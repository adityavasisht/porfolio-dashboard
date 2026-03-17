import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import YahooFinance from 'yahoo-finance2';

export const dynamic = 'force-dynamic';

const yahooFinance = new YahooFinance();

let cache: { data: any[], lastFetch: number } = { data: [], lastFetch: 0 };
const CACHE_DURATION = 14000; 

function getTicker(stockName?: string) {
  if (!stockName) return 'RELIANCE.NS'; 
  
  const name = String(stockName).toLowerCase();

  if (name.includes('reliance')) return 'RELIANCE.NS';
  if (name.includes('tcs')) return 'TCS.NS';
  if (name.includes('infosys')) return 'INFY.NS';
  if (name.includes('hdfc')) return 'HDFCBANK.NS';
  

  return 'RELIANCE.NS'; 
}

export async function GET() {
  const now = Date.now();
  if (now - cache.lastFetch < CACHE_DURATION && cache.data.length > 0) {
    return NextResponse.json(cache.data);
  }

  const rawHoldings: any[] = [];
  const filePath = path.join(process.cwd(), 'public', 'data.csv');

  await new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => rawHoldings.push(row))
      .on('end', resolve)
      .on('error', reject);
  });

  const validHoldings = rawHoldings.filter((row) => {
    const name = row['Particulars'] || row['Stock Name'];
    return name && name.trim() !== '';
  });


  const uniqueTickers = [...new Set(validHoldings.map(row => getTicker(row['Particulars'] || row['Stock Name'])))];
  const liveQuotes: Record<string, any> = {};


  for (const ticker of uniqueTickers) {
    try {
      const quote = await yahooFinance.quote(ticker);
      liveQuotes[ticker] = quote;
    } catch (error: any) {
      console.error(`Yahoo blocked/failed ${ticker}: ${error.message}`);
    }
  }


  const updatedPortfolio = validHoldings.map((row, index) => {
    const stockName = row['Particulars'] || row['Stock Name'];
    const ticker = getTicker(stockName);
    const quote = liveQuotes[ticker]; 
    
    let liveCmp: number = parseFloat(row['CMP'] || row['Purchase Price'] || 0);
    let peRatio: string | number = row['P/E Ratio'] || 'N/A';
    
    if (quote) {
      liveCmp = quote.regularMarketPrice || liveCmp;
      peRatio = quote.trailingPE || peRatio;
    }

    const purchasePrice = parseFloat(row['Purchase Price'] || row['Buy Price'] || 0);
    const qty = parseInt(row['Quantity (Qty)'] || row['Quantity'] || row['Qty'] || 0);

    return {
      id: String(index),
      name: stockName,
      sector: row['Sector'] || 'General',
      purchasePrice,
      qty,
      cmp: liveCmp,
      peRatio: typeof peRatio === 'number' ? peRatio.toFixed(2) : peRatio,
      latestEarnings: row['Latest Earnings'] || 'Pending',
    };
  });

  cache = { data: updatedPortfolio, lastFetch: now };
  return NextResponse.json(updatedPortfolio);
}