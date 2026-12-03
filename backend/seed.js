
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const connectDB = require('./config/db');
const User = require('./model/User');
const Product = require('./model/product');
const cloudinary = require('./config/cloudinary');

// Existing ShopNest users
const users = [
    {
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'ShopNest123!',
        role: 'user'
    },
    {
        name: 'Meera Kapoor',
        email: 'meera@example.com',
        password: 'ShopNest123!',
        role: 'user'
    },
    {
        name: 'Rohan Verma',
        email: 'rohan@example.com',
        password: 'ShopNest123!',
        role: 'user'
    },
    {
        name: 'ShopNest Admin',
        email: 'admin@shopnest.example',
        password: 'AdminShopNest123!',
        role: 'admin'
    }
];

// Nine ShopNest products
const products = [
    {
        name: 'Wireless Headphones',
        description: 'Bluetooth headphones with excellent sound quality.',
        price: 2499,
        category: 'Electronics',
        stock: 35,
        imageFile: 'headphones.jpg',
        rating: 4.5,
        numReviews: 24
    },
    {
        name: 'Smart Watch',
        description: 'Smart watch with fitness tracking and notifications.',
        price: 3299,
        category: 'Electronics',
        stock: 20,
        imageFile: 'smartwatch.jpg',
        rating: 4.2,
        numReviews: 18
    },
    {
        name: 'Bluetooth Speaker',
        description: 'Portable wireless speaker with clear audio.',
        price: 1799,
        category: 'Electronics',
        stock: 28,
        imageFile: 'speaker.jpg',
        rating: 4.3,
        numReviews: 16
    },
    {
        name: 'Mechanical Keyboard',
        description: 'Mechanical keyboard suitable for work and gaming.',
        price: 2899,
        category: 'Electronics',
        stock: 15,
        imageFile: 'keyboard.jpg',
        rating: 4.6,
        numReviews: 31
    },
    {
        name: 'Everyday Backpack',
        description: 'Backpack with a padded laptop compartment.',
        price: 1499,
        category: 'Accessories',
        stock: 40,
        imageFile: 'backpack.jpg',
        rating: 4.1,
        numReviews: 12
    },
    {
        name: 'Steel Water Bottle',
        description: 'Reusable insulated stainless steel water bottle.',
        price: 699,
        category: 'Home',
        stock: 60,
        imageFile: 'bottle.jpg',
        rating: 4.4,
        numReviews: 27
    },
    {
        name: 'LED Desk Lamp',
        description: 'LED desk lamp for reading and studying.',
        price: 999,
        category: 'Home',
        stock: 22,
        imageFile: 'lamp.jpg',
        rating: 4.0,
        numReviews: 9
    },
    {
        name: 'Running Shoes',
        description: 'Lightweight running shoes with cushioned support.',
        price: 2799,
        category: 'Fashion',
        stock: 18,
        imageFile: 'shoes.jpg',
        rating: 4.2,
        numReviews: 14
    },
    {
        name: 'Ceramic Coffee Mug',
        description: 'Ceramic mug for coffee and tea.',
        price: 399,
        category: 'Home',
        stock: 50,
        imageFile: 'coffee-mug.jpg',
        rating: 4.3,
        numReviews: 11
    }
];

// Upload product images to Cloudinary
const uploadProductImage = async (product) => {
    const imagePath = path.join(
        __dirname,
        'product-images',
        product.imageFile
    );

    if (!fs.existsSync(imagePath)) {
        throw new Error(`Image not found: ${product.imageFile}`);
    }

    // Stable ID means the same Cloudinary asset is overwritten
    // instead of creating a new asset on every seed run.
    const publicId = `shopnest/products/${path.parse(product.imageFile).name}`;

    const result = await cloudinary.uploader.upload(imagePath, {
        public_id: publicId,
        overwrite: true,
        resource_type: 'image'
    });

    console.log(`Image uploaded: ${product.name}`);

    return result.secure_url;
};

// Seed users without resetting existing passwords
const seedUsers = async () => {
    for (const user of users) {
        const existingUser = await User.findOne({
            email: user.email
        });

        if (existingUser) {
            existingUser.name = user.name;
            existingUser.role = user.role;

            await existingUser.save();

            console.log(`Existing user preserved: ${user.email}`);
        } else {
            const hashedPassword = await bcrypt.hash(
                user.password,
                10
            );

            await User.create({
                ...user,
                password: hashedPassword
            });

            console.log(`New user created: ${user.email}`);
        }
    }

    console.log('User seeding completed.');
};

// Seed products
const seedProducts = async () => {
    for (const product of products) {
        const imageUrl = await uploadProductImage(product);

        const { imageFile, ...productData } = product;

        await Product.updateOne(
            { name: product.name },
            {
                $set: {
                    ...productData,
                    imageUrl
                }
            },
            {
                upsert: true,
                runValidators: true
            }
        );

        console.log(`Product updated: ${product.name}`);
    }

    console.log('Nine products seeded successfully.');
};

const seedDatabase = async () => {
    try {
        console.log('Starting ShopNest seed script...');

        // Verify all image files before connecting/uploading
        for (const product of products) {
            const imagePath = path.join(
                __dirname,
                'product-images',
                product.imageFile
            );

            if (!fs.existsSync(imagePath)) {
                throw new Error(
                    `Missing image file: ${product.imageFile}`
                );
            }
        }

        await connectDB();

        // Upload images and update products
        await seedProducts();

        // Create missing users and preserve existing accounts
        await seedUsers();

        console.log('ShopNest database seeded successfully!');

    } catch (error) {
        console.error('Seeding failed:', error);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect().catch(() => {});
    }
};

seedDatabase();
