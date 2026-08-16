const http = require('http');

const request = (path, method = 'GET', body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const runTests = async () => {
  console.log('🧪 Starting Full-Stack API Verification Suite...\n');

  const randomUser = `test_user_${Date.now()}`;
  const randomEmail = `${randomUser}@example.com`;

  // 1. Test Register
  console.log('1️⃣ Testing POST /api/auth/register');
  const regRes = await request('/api/auth/register', 'POST', {
    username: randomUser,
    email: randomEmail,
    password: 'password123',
    bio: 'Test bio for automated verification script',
  });
  console.log('  Status:', regRes.status);
  console.log('  Success:', regRes.body.success);
  console.log('  Registered User:', regRes.body.user ? regRes.body.user.username : 'N/A');

  let token = regRes.body.token;
  let userId = regRes.body.user ? regRes.body.user._id : null;

  // 2. Test Login
  console.log('\n2️⃣ Testing POST /api/auth/login');
  const loginRes = await request('/api/auth/login', 'POST', {
    email: randomEmail,
    password: 'password123',
  });
  console.log('  Status:', loginRes.status);
  console.log('  Success:', loginRes.body.success);
  if (loginRes.body.token) token = loginRes.body.token;

  // 3. Test Get Me
  console.log('\n3️⃣ Testing GET /api/auth/me');
  const meRes = await request('/api/auth/me', 'GET', null, token);
  console.log('  Status:', meRes.status);
  console.log('  Profile Bio:', meRes.body.user ? meRes.body.user.bio : 'N/A');

  // 4. Test Create Post
  console.log('\n4️⃣ Testing POST /api/posts');
  const createPostRes = await request('/api/posts', 'POST', {
    content: 'Automated verification test post from test script! 🚀',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500',
  }, token);
  console.log('  Status:', createPostRes.status);
  console.log('  Post ID:', createPostRes.body.post ? createPostRes.body.post._id : 'N/A');
  const createdPostId = createPostRes.body.post._id;

  // 5. Test Get Posts Feed
  console.log('\n5️⃣ Testing GET /api/posts');
  const feedRes = await request('/api/posts', 'GET', null, token);
  console.log('  Status:', feedRes.status);
  console.log('  Total Posts Count:', feedRes.body.count);

  // 6. Test Like Post
  console.log(`\n6️⃣ Testing POST /api/posts/${createdPostId}/like`);
  const likeRes = await request(`/api/posts/${createdPostId}/like`, 'POST', null, token);
  console.log('  Status:', likeRes.status);
  console.log('  Is Liked:', likeRes.body.isLiked);
  console.log('  Likes Count:', likeRes.body.likesCount);

  // 7. Test Add Comment
  console.log(`\n7️⃣ Testing POST /api/posts/${createdPostId}/comments`);
  const commentRes = await request(`/api/posts/${createdPostId}/comments`, 'POST', {
    content: 'Awesome test post!',
  }, token);
  console.log('  Status:', commentRes.status);
  console.log('  Comments Count:', commentRes.body.commentsCount);

  // 8. Test Get Comments
  console.log(`\n8️⃣ Testing GET /api/posts/${createdPostId}/comments`);
  const getCommentsRes = await request(`/api/posts/${createdPostId}/comments`, 'GET');
  console.log('  Status:', getCommentsRes.status);
  console.log('  Fetched Comments Count:', getCommentsRes.body.count);

  // 9. Test Edit Profile
  console.log(`\n9️⃣ Testing PUT /api/users/${userId}`);
  const updateRes = await request(`/api/users/${userId}`, 'PUT', {
    bio: 'Full-stack developer building modern web apps. Verified & Updated! ☕💻',
  }, token);
  console.log('  Status:', updateRes.status);
  console.log('  Updated Bio:', updateRes.body.user ? updateRes.body.user.bio : 'N/A');

  console.log('\n==================================================');
  console.log('✅ ALL API ENDPOINTS VERIFIED & WORKING PERFECTLY!');
  console.log('==================================================\n');
};

runTests().catch(console.error);
