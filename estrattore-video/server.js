const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static('public'));

app.get('/api/estrai', async (req, res) => {
  const siteUrl = req.query.url;
  try {
    const { data: html } = await axios.get(siteUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(html);

    const iframeUrl = $('iframe[src*="fvs.io"]').attr('src');
    if (!iframeUrl) return res.json({ error: 'Iframe non trovato' });

    const { data: fvsHtml } = await axios.get(iframeUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const matches = fvsHtml.match(/(https:\/\/[^'" ]+\.(mp4|m3u8))/);
    if (matches) {
      return res.json({ video: matches[1] });
    } else {
      return res.json({ error: 'Link video non trovato' });
    }

  } catch (err) {
    console.error(err);
    res.json({ error: 'Errore nella richiesta' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('✅ Server avviato su http://localhost:' + PORT));
