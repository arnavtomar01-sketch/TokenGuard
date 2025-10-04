const express = require('express');
const path = require('path');
const { ethers } = require('ethers');
const app = express();
const PORT = process.env.PORT || 3000;
const CF_RPC = 'https://cloudflare-eth.com';
const rpc = process.env.ETH_RPC && process.env.ETH_RPC.length ? process.env.ETH_RPC : CF_RPC;
console.log('Using RPC:', rpc);
const provider = new ethers.JsonRpcProvider(rpc);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/health', (req, res) => res.json({ status: 'ok', rpc }));
app.get('/api/balance', async (req, res) => {
  try {
    const address = req.query.address;
    if (!address) return res.status(400).json({ error: 'Missing address' });
    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid Ethereum address' });
    const bal = await provider.getBalance(address);
    const eth = Number(ethers.formatEther(bal));
    return res.json({ address, balanceWei: bal.toString(), balanceEth: eth });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch balance', details: String(err) });
  }
});
app.get('/api/verify', async (req, res) => {
  try {
    const address = req.query.address;
    if (!address) return res.status(400).json({ error: 'Missing address' });
    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid Ethereum address' });
    const tokens = [{ symbol: 'DEMO', name: 'Demo Token', amount: '1234.56' }];
    return res.json({ address, verified: true, message: '100% authentic tokens (simulated)', tokens });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Verification failed', details: String(err) });
  }
});
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
