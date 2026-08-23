const fs = require('fs');
const path = require('path');
const https = require('https');

const dir = path.join(__dirname, 'public', 'images');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

const images = {
  'iphone.jpg': 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500',
  'headphones.jpg': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
  'jacket.jpg': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
  'sneakers.jpg': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500',
  'watch.jpg': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
  'wallet.jpg': 'https://images.pexels.com/photos/915915/pexels-photo-915915.jpeg?auto=compress&cs=tinysrgb&w=500',
  'keyboard.jpg': 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500',
  'monitor.jpg': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
  'jeans.jpg': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500',
  'hoodie.jpg': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500',
  'sunglasses.jpg': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500',
  'backpack.jpg': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
};

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      // Follow redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
        download(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
        return;
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
};

async function main() {
  console.log('Downloading images locally...');
  for (const [filename, url] of Object.entries(images)) {
    const dest = path.join(dir, filename);
    if (fs.existsSync(dest)) {
      console.log(`${filename} already exists, skipping.`);
      continue;
    }
    try {
      await download(url, dest);
      console.log(`Successfully downloaded ${filename}`);
    } catch (err) {
      console.error(`Failed to download ${filename}: ${err.message}`);
    }
  }
  console.log('Done!');
}

main();
