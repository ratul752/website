/* ========================================
   CURIO CART - Product Data & Helpers
   ======================================== */

const products = [
  // === ACCESSORIES ===
  {
    id: 1,
    name: 'Royal Gold Chain Necklace',
    price: 3500,
    originalPrice: null,
    category: 'accessories',
    image: 'assets/images/products/accessory-1.webp',
    description: 'Exquisite handcrafted gold chain necklace with an elegant pendant design. Perfect for adding a touch of luxury to any outfit.',
    rating: 4.8,
    reviews: 142,
    badge: null,
    inStock: true
  },
  {
    id: 2,
    name: 'Prestige Designer Watch',
    price: 12800,
    originalPrice: 15000,
    category: 'accessories',
    image: 'assets/images/products/accessory-2.webp',
    description: 'Premium designer timepiece with Swiss movement, sapphire crystal face, and genuine leather strap.',
    rating: 4.9,
    reviews: 89,
    badge: 'Sale',
    inStock: true
  },
  {
    id: 3,
    name: 'Crystal Elegance Bracelet',
    price: 2200,
    originalPrice: null,
    category: 'accessories',
    image: 'assets/images/products/accessory-3.webp',
    description: 'Stunning crystal-studded bracelet with adjustable gold clasp. Each crystal hand-selected for maximum brilliance.',
    rating: 4.6,
    reviews: 203,
    badge: 'New',
    inStock: true
  },
  {
    id: 4,
    name: 'Luxe Aviator Sunglasses',
    price: 4500,
    originalPrice: null,
    category: 'accessories',
    image: 'assets/images/products/accessory-4.webp',
    description: 'UV400 protection aviator sunglasses with gold-plated frames and gradient polarized lenses.',
    rating: 4.7,
    reviews: 167,
    badge: 'Hot',
    inStock: true
  },

  // === LAMPS ===
  {
    id: 5,
    name: 'Crystal Chandelier Table Lamp',
    price: 8900,
    originalPrice: null,
    category: 'lamps',
    image: 'assets/images/products/lamp-1.webp',
    description: 'Breathtaking crystal chandelier table lamp that casts prismatic light patterns. A true centerpiece for any room.',
    rating: 4.9,
    reviews: 76,
    badge: 'New',
    inStock: true
  },
  {
    id: 6,
    name: 'Modern Arc Floor Lamp',
    price: 15500,
    originalPrice: 18000,
    category: 'lamps',
    image: 'assets/images/products/lamp-2.webp',
    description: 'Contemporary arc floor lamp with adjustable arm and warm ambient lighting. Brushed gold finish.',
    rating: 4.5,
    reviews: 54,
    badge: 'Sale',
    inStock: true
  },
  {
    id: 7,
    name: 'LED Ambient Mood Lamp',
    price: 3200,
    originalPrice: null,
    category: 'lamps',
    image: 'assets/images/products/lamp-3.webp',
    description: 'Smart LED mood lamp with 16 million color options and app control. Create the perfect ambiance.',
    rating: 4.4,
    reviews: 312,
    badge: null,
    inStock: true
  },
  {
    id: 8,
    name: 'Himalayan Salt Lamp',
    price: 2800,
    originalPrice: null,
    category: 'lamps',
    image: 'assets/images/products/lamp-4.webp',
    description: 'Authentic hand-carved Himalayan salt lamp. Natural air purifier with soothing warm glow.',
    rating: 4.7,
    reviews: 428,
    badge: 'Hot',
    inStock: true
  },

  // === PERFUMES ===
  {
    id: 9,
    name: 'Midnight Rose Eau de Parfum',
    price: 5500,
    originalPrice: null,
    category: 'perfumes',
    image: 'assets/images/products/perfume-1.webp',
    description: 'An enchanting blend of Bulgarian rose, midnight jasmine, and warm amber. Long-lasting 8+ hours.',
    rating: 4.8,
    reviews: 195,
    badge: 'New',
    inStock: true
  },
  {
    id: 10,
    name: 'Ocean Breeze Cologne',
    price: 4200,
    originalPrice: null,
    category: 'perfumes',
    image: 'assets/images/products/perfume-2.webp',
    description: 'Fresh aquatic fragrance with notes of sea salt, bergamot, and driftwood. Perfect for everyday elegance.',
    rating: 4.5,
    reviews: 156,
    badge: null,
    inStock: true
  },
  {
    id: 11,
    name: 'Royal Oud Premium',
    price: 9800,
    originalPrice: null,
    category: 'perfumes',
    image: 'assets/images/products/perfume-3.webp',
    description: 'Luxurious oud-based fragrance with saffron, sandalwood, and musk. A scent of pure royalty.',
    rating: 4.9,
    reviews: 67,
    badge: 'Limited',
    inStock: true
  },
  {
    id: 12,
    name: 'Velvet Noir Intense',
    price: 6500,
    originalPrice: 7800,
    category: 'perfumes',
    image: 'assets/images/products/perfume-4.webp',
    description: 'Dark, mysterious fragrance with black vanilla, smoky incense, and leather notes. Intensely captivating.',
    rating: 4.7,
    reviews: 134,
    badge: 'Sale',
    inStock: true
  },

  // === BEAUTY ===
  {
    id: 13,
    name: '24K Gold Face Serum',
    price: 3800,
    originalPrice: null,
    category: 'beauty',
    image: 'assets/images/products/beauty-1.webp',
    description: 'Anti-aging face serum infused with 24K gold particles and hyaluronic acid. Reveals radiant, youthful skin.',
    rating: 4.8,
    reviews: 287,
    badge: 'Hot',
    inStock: true
  },
  {
    id: 14,
    name: 'Luxury Gold Face Mask',
    price: 2500,
    originalPrice: null,
    category: 'beauty',
    image: 'assets/images/products/beauty-2.webp',
    description: 'Indulgent gold-infused face mask for deep hydration and firming. Spa-quality results at home.',
    rating: 4.6,
    reviews: 198,
    badge: 'New',
    inStock: true
  },
  {
    id: 15,
    name: 'Velvet Lip Gloss Collection',
    price: 1800,
    originalPrice: null,
    category: 'beauty',
    image: 'assets/images/products/beauty-3.webp',
    description: 'Set of 3 luxurious lip glosses in rose pink, nude, and berry. Non-sticky, long-wear formula.',
    rating: 4.4,
    reviews: 342,
    badge: null,
    inStock: true
  },
  {
    id: 16,
    name: 'Complete Skincare Ritual Kit',
    price: 7500,
    originalPrice: 9200,
    category: 'beauty',
    image: 'assets/images/products/beauty-4.webp',
    description: 'Complete 5-step skincare routine: cleanser, toner, serum, moisturizer, and eye cream. Premium botanicals.',
    rating: 4.9,
    reviews: 112,
    badge: 'Sale',
    inStock: true
  },

  // === CLOTHES (Coming Soon) ===
  {
    id: 17,
    name: 'Premium Silk Shirt',
    price: 4500,
    originalPrice: null,
    category: 'clothes',
    image: null,
    description: 'Luxurious 100% mulberry silk shirt with a modern tailored fit. Coming soon to Curio Cart.',
    rating: 0,
    reviews: 0,
    badge: 'Coming Soon',
    inStock: false
  },
  {
    id: 18,
    name: 'Designer Casual Jacket',
    price: 8900,
    originalPrice: null,
    category: 'clothes',
    image: null,
    description: 'Premium casual jacket with Italian craftsmanship. Stay tuned for the launch.',
    rating: 0,
    reviews: 0,
    badge: 'Coming Soon',
    inStock: false
  }
];

// --- Helper Functions ---

function formatPrice(price) {
  const amount = Number(price);
  return '৳' + (Number.isFinite(amount) ? amount : 0).toLocaleString('en-IN');
}

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getProductsByCategory(category) {
  if (category === 'all') return products.filter(p => p.category !== 'clothes');
  return products.filter(p => p.category === category);
}

function getProductById(id) {
  const productId = Number(id);
  if (!Number.isInteger(productId)) return null;
  return products.find(p => p.id === productId) || null;
}

function searchProducts(query) {
  const q = String(query ?? '').toLowerCase().trim();
  if (!q) return products.filter(p => p.category !== 'clothes');
  return products.filter(p =>
    p.category !== 'clothes' && (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    )
  );
}

function sortProducts(productList, sortBy) {
  const sorted = [...productList];
  switch (sortBy) {
    case 'price-low':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => {
        const badgeOrder = { 'New': 0, 'Hot': 1, 'Limited': 2, 'Sale': 3, 'Coming Soon': 5 };
        const aOrder = a.badge ? (badgeOrder[a.badge] ?? 4) : 4;
        const bOrder = b.badge ? (badgeOrder[b.badge] ?? 4) : 4;
        return aOrder - bOrder;
      });
      break;
  }
  return sorted;
}

function getFeaturedProducts() {
  return products.filter(p => p.badge && p.badge !== 'Coming Soon').slice(0, 8);
}

// Export to global scope
window.products = products;
window.formatPrice = formatPrice;
window.escapeHTML = escapeHTML;
window.getProductsByCategory = getProductsByCategory;
window.getProductById = getProductById;
window.searchProducts = searchProducts;
window.sortProducts = sortProducts;
window.getFeaturedProducts = getFeaturedProducts;
