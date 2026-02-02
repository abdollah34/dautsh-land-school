#!/bin/bash

# Create PWA icons from a base SVG or image
# This script generates all required icon sizes for PWA

# Base SVG content for the app icon
cat > icon-base.svg << 'EOF'
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="512" height="512" rx="80" fill="url(#bgGradient)"/>
  
  <!-- Main Icon - German Flag inspired design with book -->
  <g transform="translate(128, 128)">
    <!-- Book base -->
    <rect x="50" y="80" width="160" height="200" rx="8" fill="#ffffff" stroke="#e1e5e9" stroke-width="2"/>
    <rect x="50" y="80" width="160" height="60" rx="8" fill="#000000"/>
    <rect x="50" y="140" width="160" height="60" fill="#DD0000"/>
    <rect x="50" y="200" width="160" height="80" rx="8" fill="#FFCE00"/>
    
    <!-- Book spine -->
    <rect x="45" y="80" width="10" height="200" rx="4" fill="#d1d5db"/>
    
    <!-- German text on book -->
    <text x="130" y="115" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="white" text-anchor="middle">DEUTSCH</text>
    <text x="130" y="175" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="white" text-anchor="middle">LERNEN</text>
    
    <!-- Bookmark -->
    <polygon points="220,80 235,80 235,140 227.5,130 220,140" fill="#4f46e5"/>
  </g>
  
  <!-- Learning progress indicator -->
  <circle cx="400" cy="120" r="20" fill="#10b981"/>
  <text x="400" y="126" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="white" text-anchor="middle">✓</text>
</svg>
EOF

echo "Icon base SVG created: icon-base.svg"
echo ""
echo "To generate all PWA icons, you can use one of these methods:"
echo ""
echo "Method 1 - Using ImageMagick (if installed):"
echo "magick icon-base.svg -resize 72x72 icon-72x72.png"
echo "magick icon-base.svg -resize 96x96 icon-96x96.png" 
echo "magick icon-base.svg -resize 128x128 icon-128x128.png"
echo "magick icon-base.svg -resize 144x144 icon-144x144.png"
echo "magick icon-base.svg -resize 152x152 icon-152x152.png"
echo "magick icon-base.svg -resize 192x192 icon-192x192.png"
echo "magick icon-base.svg -resize 384x384 icon-384x384.png"
echo "magick icon-base.svg -resize 512x512 icon-512x512.png"
echo ""
echo "Method 2 - Using online tools:"
echo "1. Upload icon-base.svg to favicon.io or similar PWA icon generator"
echo "2. Download the generated icons package"
echo "3. Place the PNG files in this directory"
echo ""
echo "Method 3 - Manual creation:"
echo "Use any image editor to create PNG files at the required sizes"