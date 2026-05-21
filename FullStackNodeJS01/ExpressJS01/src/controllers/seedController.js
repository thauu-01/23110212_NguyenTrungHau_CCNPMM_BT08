const Product = require("../models/product");

const seedProducts = [
  {
    name: "Nike Air Force 1",
    description: "Classic white basketball shoe with iconic swoosh design. Perfect for daily wear and streetwear.",
    price: 120,
    salePrice: 95,
    category: "Casual",
    brand: "Nike",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
    ],
    stock: 50,
    sold: 150,
    views: 450,
    rating: 5,
    isNew: true,
    isBestSeller: true,
    isPromotion: true,
    tags: ["casual", "white", "iconic"]
  },
  {
    name: "Nike Air Max 90",
    description: "Legendary running shoe with visible Air cushioning. Comfortable and stylish for all-day wear.",
    price: 140,
    salePrice: 110,
    category: "Running",
    brand: "Nike",
    images: [
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600"
    ],
    stock: 35,
    sold: 200,
    views: 520,
    rating: 5,
    isNew: false,
    isBestSeller: true,
    isPromotion: false,
    tags: ["running", "air", "comfortable"]
  },
  {
    name: "Nike Basketball Pro",
    description: "High-performance basketball shoes with ankle support. Designed for intense court action.",
    price: 150,
    salePrice: 120,
    category: "Basketball",
    brand: "Nike",
    images: [
      "https://images.unsplash.com/photo-1579338559194-a162d19de842?w=600",
      "https://images.unsplash.com/photo-1579338559194-a162d19de842?w=600"
    ],
    stock: 25,
    sold: 80,
    views: 310,
    rating: 5,
    isNew: true,
    isBestSeller: false,
    isPromotion: false,
    tags: ["basketball", "sports", "high-performance"]
  },
  {
    name: "Adidas Stan Smith",
    description: "Timeless tennis shoe turned iconic fashion statement. Ultra-clean white leather design.",
    price: 100,
    salePrice: 75,
    category: "Casual",
    brand: "Adidas",
    images: [
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600",
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600"
    ],
    stock: 60,
    sold: 250,
    views: 680,
    rating: 5,
    isNew: false,
    isBestSeller: true,
    isPromotion: true,
    tags: ["casual", "classic", "white"]
  },
  {
    name: "Adidas Ultra Boost",
    description: "Supreme comfort running shoe with responsive cushioning. Perfect for long-distance running.",
    price: 180,
    salePrice: 145,
    category: "Running",
    brand: "Adidas",
    images: [
      "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600",
      "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600"
    ],
    stock: 40,
    sold: 120,
    views: 480,
    rating: 5,
    isNew: true,
    isBestSeller: true,
    isPromotion: false,
    tags: ["running", "boost", "comfortable"]
  },
  {
    name: "Adidas Soccer Predator",
    description: "Professional soccer shoe with enhanced ball control. Used by professional athletes worldwide.",
    price: 160,
    salePrice: 130,
    category: "Soccer",
    brand: "Adidas",
    images: [
      "https://images.unsplash.com/photo-1508184964243-ee623c27d09a?w=600",
      "https://images.unsplash.com/photo-1508184964243-ee623c27d09a?w=600"
    ],
    stock: 30,
    sold: 95,
    views: 290,
    rating: 5,
    isNew: false,
    isBestSeller: false,
    isPromotion: false,
    tags: ["soccer", "professional", "sport"]
  },
  {
    name: "Nike Revolution 6",
    description: "Budget-friendly running shoe with basic comfort. Great entry-level option for runners.",
    price: 65,
    salePrice: 50,
    category: "Running",
    brand: "Nike",
    images: [
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600"
    ],
    stock: 100,
    sold: 400,
    views: 790,
    rating: 4,
    isNew: false,
    isBestSeller: true,
    isPromotion: true,
    tags: ["running", "budget", "beginner"]
  },
  {
    name: "Adidas NMD R1",
    description: "Modern lifestyle shoe combining comfort and style. Perfect for casual everyday wear.",
    price: 130,
    salePrice: 99,
    category: "Casual",
    brand: "Adidas",
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600"
    ],
    stock: 45,
    sold: 180,
    views: 410,
    rating: 4,
    isNew: true,
    isBestSeller: false,
    isPromotion: true,
    tags: ["casual", "modern", "lifestyle"]
  },
  {
    name: "Nike Pegasus 39",
    description: "Incredible responsive running shoe with double Air Zoom units. Made for standard running goals.",
    price: 130,
    salePrice: 105,
    category: "Running",
    brand: "Nike",
    images: ["https://images.unsplash.com/photo-1539185441755-769473a23570?w=600"],
    stock: 40,
    sold: 210,
    views: 460,
    rating: 5,
    isNew: true,
    isBestSeller: true,
    isPromotion: false,
    tags: ["running", "zoom", "pegasus"]
  },
  {
    name: "Adidas Superstar",
    description: "The original shell-toe design. Born on the courts, adopted by the hip-hop legends.",
    price: 95,
    salePrice: 80,
    category: "Casual",
    brand: "Adidas",
    images: ["https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600"],
    stock: 70,
    sold: 320,
    views: 650,
    rating: 5,
    isNew: false,
    isBestSeller: true,
    isPromotion: true,
    tags: ["casual", "classic", "superstar"]
  },
  {
    name: "Nike Blazer Mid 77",
    description: "Retro basketball aesthetic with premium leather construction. A timeless vintage classic.",
    price: 110,
    salePrice: 90,
    category: "Casual",
    brand: "Nike",
    images: ["https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600"],
    stock: 30,
    sold: 170,
    views: 390,
    rating: 4,
    isNew: false,
    isBestSeller: false,
    isPromotion: false,
    tags: ["casual", "retro", "vintage"]
  },
  {
    name: "Adidas Questar",
    description: "An daily trainer featuring cloudfoam midsole for supreme softness. Excellent padding.",
    price: 85,
    salePrice: 65,
    category: "Running",
    brand: "Adidas",
    images: ["https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600"],
    stock: 50,
    sold: 110,
    views: 280,
    rating: 4,
    isNew: true,
    isBestSeller: false,
    isPromotion: true,
    tags: ["running", "cloudfoam", "budget"]
  },
  {
    name: "Nike Zoom Fly 5",
    description: "Premium marathon race shoe with carbon fiber plate inside the responsive foam.",
    price: 170,
    salePrice: 140,
    category: "Running",
    brand: "Nike",
    images: ["https://images.unsplash.com/photo-1512374382149-4332c6c02150?w=600"],
    stock: 20,
    sold: 165,
    views: 430,
    rating: 5,
    isNew: true,
    isBestSeller: true,
    isPromotion: false,
    tags: ["running", "race", "marathon"]
  },
  {
    name: "Adidas Forum Low",
    description: "Legendary strap sneaker with premium leather upper. The definitive streetwear choice.",
    price: 110,
    salePrice: 85,
    category: "Casual",
    brand: "Adidas",
    images: ["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600"],
    stock: 35,
    sold: 185,
    views: 405,
    rating: 5,
    isNew: false,
    isBestSeller: false,
    isPromotion: true,
    tags: ["casual", "strap", "streetwear"]
  },
  {
    name: "Nike Air Max Excee",
    description: "Tribute to the classic Air Max 90 with elongated design lines and modern proportions.",
    price: 90,
    salePrice: 75,
    category: "Casual",
    brand: "Nike",
    images: ["https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=600"],
    stock: 45,
    sold: 135,
    views: 330,
    rating: 4,
    isNew: false,
    isBestSeller: false,
    isPromotion: true,
    tags: ["casual", "airmax", "style"]
  }
];

const createSeedData = async (req, res) => {
  try {
    await Product.deleteMany({});
    const result = await Product.insertMany(seedProducts);
    return res.status(200).json({
      EC: 0,
      EM: "Seed data created successfully",
      DT: result
    });
  } catch (error) {
    return res.status(500).json({
      EC: 1,
      EM: error.message,
      DT: null
    });
  }
};

module.exports = { createSeedData };
