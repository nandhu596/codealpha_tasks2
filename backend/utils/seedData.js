const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const connectDB = require('../config/db');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});

    console.log('👤 Creating demo users...');
    const user1 = await User.create({
      username: 'alex_developer',
      email: 'alex@example.com',
      password: 'password123',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Full-stack developer building modern web apps. Coffee & Code ☕💻',
    });

    const user2 = await User.create({
      username: 'sarah_design',
      email: 'sarah@example.com',
      password: 'password123',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      bio: 'UI/UX Designer passionate about minimal aesthetics and dynamic micro-interactions ✨',
    });

    const user3 = await User.create({
      username: 'tech_insider',
      email: 'tech@example.com',
      password: 'password123',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bio: 'Sharing daily updates on AI, web development, and tech innovations 🚀',
    });

    // Establish follow relationships: Alex follows Sarah and Tech Insider
    user1.following.push(user2._id, user3._id);
    user2.followers.push(user1._id);
    user3.followers.push(user1._id);

    // Sarah follows Alex
    user2.following.push(user1._id);
    user1.followers.push(user2._id);

    await user1.save();
    await user2.save();
    await user3.save();

    console.log('📝 Creating sample posts...');
    const post1 = await Post.create({
      author: user1._id,
      content: 'Just launched our new Mini Social Media Platform! Built with Express, MongoDB, and Vanilla JavaScript. What do you think? 🚀🔥',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      likes: [user2._id, user3._id],
    });

    const post2 = await Post.create({
      author: user2._id,
      content: 'Working on a new design system token set. Soft shadows, HSL color harmony, and fluid typography make all the difference!',
      image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
      likes: [user1._id],
    });

    const post3 = await Post.create({
      author: user3._id,
      content: 'AI pair programming tools are accelerating full-stack web development at unprecedented speed. Exciting times to be a developer!',
      image: '',
      likes: [user1._id, user2._id],
    });

    console.log('💬 Creating sample comments...');
    await Comment.create({
      post: post1._id,
      author: user2._id,
      content: 'Looks incredibly crisp and responsive! Love the UI design!',
    });

    await Comment.create({
      post: post1._id,
      author: user3._id,
      content: 'Great work! The API architecture and speed are super impressive.',
    });

    await Comment.create({
      post: post2._id,
      author: user1._id,
      content: 'Minimalism at its best. Cant wait to see the final layout components!',
    });

    console.log('✅ Database seeded successfully!');
    console.log('\nSample Login Credentials:');
    console.log('1. Email: alex@example.com | Password: password123');
    console.log('2. Email: sarah@example.com | Password: password123');
    console.log('3. Email: tech@example.com  | Password: password123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
