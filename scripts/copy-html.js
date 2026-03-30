#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

// Copy index.html to public directory
const htmlPath = path.join(__dirname, '..', 'index.html')
const publicPath = path.join(__dirname, '..', 'public', 'index.html')

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, '..', 'public')
if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
}

// Copy HTML file
fs.copyFileSync(htmlPath, publicPath)
console.log('✓ index.html copied to public/')
