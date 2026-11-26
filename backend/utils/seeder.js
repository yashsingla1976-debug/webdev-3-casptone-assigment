const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');
const Notification = require('../models/Notification');

const sampleUsers = [
  {
    name: 'Admin Moderator',
    email: 'admin@blogsphere.com',
    password: 'password123',
    role: 'Admin',
    bio: 'Chief Platform Administrator & Community Lead at BlogSphere.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    website: 'https://blogsphere.dev',
  },
  {
    name: 'Sarah Connor',
    email: 'sarah@blogsphere.com',
    password: 'password123',
    role: 'Author',
    bio: 'Senior Software Engineer writing about React, TypeScript, and modern front-end architectures.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    website: 'https://sarahconnor.tech',
  },
  {
    name: 'Alex Rivera',
    email: 'alex@blogsphere.com',
    password: 'password123',
    role: 'Author',
    bio: 'Full Stack JavaScript Architect. Passionate about Node.js microservices, distributed systems, and clean code.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    website: 'https://alexrivera.io',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@blogsphere.com',
    password: 'password123',
    role: 'Author',
    bio: 'AI/ML Enthusiast and Cloud DevOps Engineer. Breaking down complex machine learning algorithms.',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    website: 'https://priyasharma.ai',
  },
  {
    name: 'Elena Vance',
    email: 'reader@blogsphere.com',
    password: 'password123',
    role: 'Reader',
    bio: 'Tech learner, avid reader, and aspiring front-end developer based in Austin.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop&q=80',
    website: '',
  },
];

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blogsphere';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('[Seeder] Connected to MongoDB');

    // Clean existing data
    await Promise.all([
      User.deleteMany(),
      Post.deleteMany(),
      Comment.deleteMany(),
      Follow.deleteMany(),
      Notification.deleteMany(),
    ]);
    console.log('[Seeder] Cleared previous records');

    // Create users (using save to trigger password hashing)
    const createdUsers = [];
    for (const u of sampleUsers) {
      const newUser = new User(u);
      await newUser.save();
      createdUsers.push(newUser);
    }
    const [admin, sarah, alex, priya, elena] = createdUsers;
    console.log(`[Seeder] Created ${createdUsers.length} users`);

    // Create sample posts
    const samplePosts = [
      {
        title: 'Mastering Modern React 19: Server Actions, Hooks, and Best Practices',
        summary: 'A comprehensive deep dive into the latest features of React 19, including Server Components, Actions, and performance optimisations.',
        content: `React 19 brings some of the most exciting architectural improvements the React ecosystem has seen in years. In this post, we'll dissect how Server Actions simplify data mutations, how the new compiler eliminates manual useMemo and useCallback hooks, and how you can optimize your web applications for lightning-fast First Contentful Paint.

### Why Server Components Matter
Server Components run exclusively on the server, producing zero JavaScript bundle footprint on the client. This means users receive fully rendered HTML and minimal hydration overhead.

\`\`\`javascript
// Example Server Action
async function updateUser(formData) {
  'use server';
  const name = formData.get('name');
  await db.users.update({ name });
}
\`\`\`

### Key Takeaways
1. **Zero-bundle overhead** for non-interactive widgets.
2. Direct access to databases and backend resources without boilerplate REST endpoints.
3. Automatic progressive enhancement when JavaScript is disabled or loading.

Start refactoring your legacy apps today to leverage these superpowers!`,
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&auto=format&fit=crop&q=80',
        author: sarah._id,
        tags: ['react', 'javascript', 'frontend', 'webdev'],
        status: 'published',
        views: 240,
        isFeatured: true,
      },
      {
        title: 'Building Scalable Real-Time Applications with Node.js and Socket.IO',
        summary: 'Learn how to architect robust, low-latency communication channels using WebSockets, Redis pub/sub adapters, and Express.',
        content: `Real-time web applications have become the industry standard. Whether it is live chat, real-time analytics dashboards, collaborative document editing, or push notifications, users expect immediate feedback.

### The WebSocket Advantage
Traditional HTTP polling introduces unnecessary latency and header overhead. WebSockets establish a full-duplex TCP socket connection between client and server, allowing bidirectional data streaming with mere milliseconds of overhead.

### Socket.IO Room Architecture
One of the greatest features in Socket.IO is its native **Rooms** primitive. By isolating broadcasts into specific room channels (e.g., \`user_\${userId}\` or \`post_\${postId}\`), we prevent broadcasting sensitive events to unauthorized listeners.

\`\`\`javascript
io.on('connection', (socket) => {
  socket.on('join_user_room', (userId) => {
    socket.join(\`user_\${userId}\`);
  });
});
\`\`\`

With proper connection pooling and clustering, Node.js and Socket.IO can effortlessly scale to handle tens of thousands of concurrent connections.`,
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80',
        author: alex._id,
        tags: ['nodejs', 'socketio', 'backend', 'architecture'],
        status: 'published',
        views: 185,
        isFeatured: true,
      },
      {
        title: 'Demystifying MongoDB Text Indexing and Aggregation Pipelines',
        summary: 'Explore full-text search indexing, stemming, relevance weights, and high-performance aggregation pipelines in MongoDB.',
        content: `When building social platforms and content hubs, search functionality is a make-or-break feature. While Elasticsearch is great for multi-node enterprise deployments, MongoDB's built-in **$text** indexing provides incredible capabilities out of the box.

### Setting Up Multi-Field Text Indexes
You can weight different fields so that title matches score significantly higher than body matches:

\`\`\`javascript
postSchema.index(
  { title: 'text', tags: 'text', content: 'text' },
  { weights: { title: 10, tags: 5, content: 1 } }
);
\`\`\`

When executing a search query:
\`\`\`javascript
Post.find(
  { $text: { $search: 'reactive architecture' } },
  { score: { $meta: 'textScore' } }
).sort({ score: { $meta: 'textScore' } });
\`\`\`

This delivers blazingly fast, relevance-ordered search results without maintaining separate search infrastructure.`,
        coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=1200&auto=format&fit=crop&q=80',
        author: priya._id,
        tags: ['mongodb', 'database', 'backend', 'performance'],
        status: 'published',
        views: 132,
        isFeatured: false,
      },
      {
        title: 'The Future of AI-Assisted Development: Beyond Autocomplete',
        summary: 'How intelligent agents and context-aware LLMs are reshaping software engineering, automated testing, and developer productivity.',
        content: `Artificial intelligence has progressed beyond simple code autocomplete snippets. Today, autonomous and semi-autonomous coding agents can review pull requests, identify security vulnerabilities, run automated test suites, and refactor whole codebases.

### The Agentic Loop
Modern AI coding systems rely on a feedback loop:
1. **Plan:** Understand user intent and formulate multi-step execution graphs.
2. **Execute:** Execute sandboxed commands, generate files, and inspect outputs.
3. **Reflect & Verify:** Analyze compilation and test errors to self-correct in real time.

Developers who embrace these workflows report up to a 40% reduction in repetitive boilerplate tasks, leaving more time for architectural creativity and system design.`,
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80',
        author: priya._id,
        tags: ['ai', 'future', 'technology', 'productivity'],
        status: 'published',
        views: 310,
        isFeatured: true,
      },
      {
        title: 'Microservices vs Monoliths in 2026: An Honest Retrospective',
        summary: 'Why many engineering teams are transitioning back to modular monoliths after experiencing microservice complexity fatigue.',
        content: `Ten years ago, microservices were hailed as the ultimate silver bullet for every engineering problem. Today, the pendulum is swinging back toward the **Modular Monolith**.

### The Hidden Tax of Microservices
- Distributed tracing and network latency.
- Data consistency across independent databases (eventual consistency nightmares).
- Complex Kubernetes deployments and observability overhead.

For 95% of businesses, a well-structured, modular monolithic architecture with clean boundary domains offers the best balance of velocity, testability, and operational simplicity.`,
        coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
        author: alex._id,
        tags: ['architecture', 'microservices', 'cloud', 'devops'],
        status: 'published',
        views: 95,
        isFeatured: false,
      },
      {
        title: '[Draft] Exploring WebAssembly with Rust for Browser Performance',
        summary: 'Work in progress notes on compiling compute-heavy Rust audio and canvas algorithms directly into WebAssembly modules.',
        content: `This is an unpublished draft exploring WebAssembly (WASM) and Rust integrations in frontend applications. Notes and benchmarks will be added soon.`,
        coverImage: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&auto=format&fit=crop&q=80',
        author: sarah._id,
        tags: ['rust', 'webassembly', 'performance'],
        status: 'draft',
        views: 0,
        isFeatured: false,
      },
    ];

    const createdPosts = [];
    for (const p of samplePosts) {
      const newPost = new Post(p);
      await newPost.save();
      createdPosts.push(newPost);
    }
    console.log(`[Seeder] Created ${createdPosts.length} posts`);

    // Add likes
    const [p1, p2, p3, p4] = createdPosts;
    p1.likes = [alex._id, priya._id, elena._id];
    p2.likes = [sarah._id, elena._id];
    p3.likes = [alex._id, sarah._id];
    p4.likes = [sarah._id, alex._id, priya._id, elena._id];
    await Promise.all([p1.save(), p2.save(), p3.save(), p4.save()]);

    // Create Follow relationships
    await Promise.all([
      Follow.create({ follower: elena._id, following: sarah._id }),
      Follow.create({ follower: elena._id, following: priya._id }),
      Follow.create({ follower: alex._id, following: sarah._id }),
      Follow.create({ follower: sarah._id, following: alex._id }),
    ]);
    console.log('[Seeder] Created follow relationships');

    // Create Nested Comments on Post 1
    const comment1 = await Comment.create({
      post: p1._id,
      author: alex._id,
      content: 'Terrific breakdown of React 19 Server Actions, Sarah! How do you handle optimistic UI updates with Server Actions?',
      parentComment: null,
      likes: [sarah._id, elena._id],
    });

    const reply1 = await Comment.create({
      post: p1._id,
      author: sarah._id,
      content: 'Great question Alex! In React 19, the new useOptimistic hook pairs perfectly with Server Actions. You update the client state immediately while the action executes on the server.',
      parentComment: comment1._id,
      likes: [alex._id],
    });

    const reply2 = await Comment.create({
      post: p1._id,
      author: elena._id,
      content: 'This explains it so clearly, thanks both! Trying this out on my current side-project.',
      parentComment: comment1._id,
      likes: [],
    });

    // Comment on Post 2
    const comment2 = await Comment.create({
      post: p2._id,
      author: elena._id,
      content: 'Socket.IO rooms made live notifications super simple in our team project. Great guide!',
      parentComment: null,
      likes: [alex._id],
    });
    console.log('[Seeder] Created comments and threaded replies');

    // Create sample notifications
    await Promise.all([
      Notification.create({
        recipient: sarah._id,
        sender: alex._id,
        type: 'comment',
        post: p1._id,
        comment: comment1._id,
        message: 'Alex Rivera commented on your post "Mastering Modern React 19..."',
        read: false,
      }),
      Notification.create({
        recipient: sarah._id,
        sender: elena._id,
        type: 'follow',
        message: 'Elena Vance started following you!',
        read: false,
      }),
      Notification.create({
        recipient: alex._id,
        sender: elena._id,
        type: 'like',
        post: p2._id,
        message: 'Elena Vance liked your post "Building Scalable Real-Time Applications..."',
        read: true,
      }),
    ]);
    console.log('[Seeder] Created initial notifications');

    console.log('\n==========================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('==========================================');
    console.log('Test Accounts available:');
    console.log('  Admin:  admin@blogsphere.com   / password123');
    console.log('  Author: sarah@blogsphere.com   / password123');
    console.log('  Author: alex@blogsphere.com    / password123');
    console.log('  Author: priya@blogsphere.com   / password123');
    console.log('  Reader: reader@blogsphere.com  / password123');
    console.log('==========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
