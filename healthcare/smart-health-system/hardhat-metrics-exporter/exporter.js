const express = require('express');
const prometheusClient = require('prom-client');
const { Web3 } = require('web3');

const app = express();
const register = new prometheusClient.Registry();

const web3 = new Web3('http://localhost:8545');

// Metric: Total Number of Transactions
const transactionCounter = new prometheusClient.Counter({
  name: 'hardhat_transaction_count',
  help: 'Total number of transactions',
});
register.registerMetric(transactionCounter);

// Metric: Total Gas Fees
const gasFeeGauge = new prometheusClient.Gauge({
  name: 'hardhat_gas_fees',
  help: 'Total gas fees for transactions',
});
register.registerMetric(gasFeeGauge);

// Metric: Number of Accounts
const accountsGauge = new prometheusClient.Gauge({
  name: 'hardhat_number_of_accounts',
  help: 'Number of accounts in the network',
});
register.registerMetric(accountsGauge);

// Metric: Block Time
const blockTimeHistogram = new prometheusClient.Histogram({
  name: 'hardhat_block_time',
  help: 'Time taken to mine a new block',
  buckets: [0.5, 1, 2, 5, 10], // Example buckets in seconds
});
register.registerMetric(blockTimeHistogram);

let lastBlockTime = 0;

// Metric: Pending Transactions
const pendingTransactionsGauge = new prometheusClient.Gauge({
  name: 'hardhat_pending_transactions',
  help: 'Number of pending transactions',
});
register.registerMetric(pendingTransactionsGauge);

// Metric: Transaction Latency
const transactionLatencyHistogram = new prometheusClient.Histogram({
  name: 'hardhat_transaction_latency',
  help: 'Time taken for a transaction to be mined',
  buckets: [1, 5, 10, 30, 60], // Example buckets in seconds
});
register.registerMetric(transactionLatencyHistogram);

// Metric: Average Gas Price
const averageGasPriceGauge = new prometheusClient.Gauge({
  name: 'hardhat_average_gas_price',
  help: 'Average gas price of transactions',
});
register.registerMetric(averageGasPriceGauge);

// Metric: Failed Transactions
const failedTransactionsCounter = new prometheusClient.Counter({
  name: 'hardhat_failed_transactions',
  help: 'Total number of failed transactions',
});
register.registerMetric(failedTransactionsCounter);

// Update metrics periodically
setInterval(async () => {
  try {
    const latestBlock = await web3.eth.getBlock('latest');
    const transactions = latestBlock.transactions;

    // Update Transaction Counter
    transactionCounter.inc(transactions.length);

    // Update Gas Fees
    let totalGasFees = BigInt(0);
    let totalGasPrice = BigInt(0);

    for (const txHash of transactions) {
      const receipt = await web3.eth.getTransactionReceipt(txHash);
      const tx = await web3.eth.getTransaction(txHash);
      
      if (receipt && tx) {
        totalGasFees += BigInt(receipt.gasUsed) * BigInt(tx.gasPrice);
        totalGasPrice += BigInt(tx.gasPrice);

        // Update Failed Transactions
        if (!receipt.status) {
          failedTransactionsCounter.inc();
        }

        // Update Transaction Latency
        const latency = latestBlock.number - tx.blockNumber;
        if (latency >= 0) {
          transactionLatencyHistogram.observe(latency);
        }
      }
    }

    // Update Average Gas Price
    const averageGasPrice = transactions.length ? totalGasPrice / BigInt(transactions.length) : 0n;
    averageGasPriceGauge.set(Number(averageGasPrice));

    // Update Gas Fee Gauge
    gasFeeGauge.set(Number(totalGasFees)); // Convert BigInt to Number before setting the gauge

    // Update Number of Accounts
    const accounts = await web3.eth.getAccounts();
    accountsGauge.set(accounts.length);

    // Update Pending Transactions
    const pendingTxCount = await web3.eth.getBlockTransactionCount('pending');
    pendingTransactionsGauge.set(pendingTxCount);

    // Update Block Time
    const currentTime = latestBlock.timestamp;
    if (lastBlockTime) {
      const blockTime = currentTime - lastBlockTime;
      if (blockTime >= 0) {
        blockTimeHistogram.observe(blockTime);
      }
    }
    lastBlockTime = currentTime;

  } catch (err) {
    console.error('Error updating metrics:', err);
  }
}, 15000); // Update every 15 seconds

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(3000, () => {
  console.log('Metrics exporter listening on port 3000');
});
