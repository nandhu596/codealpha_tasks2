/* ==========================================================================
   MINI SOCIAL MEDIA PLATFORM - HOME FEED JS
   ========================================================================== */

let currentFeedTab = 'following';
let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();
  currentUser = getStoredUser();

  // Load current user profile from server to ensure fresh state
  try {
    const meData = await apiRequest('/auth/me');
    if (meData.success) {
      currentUser = meData.user;
      setStoredUser(currentUser);
    }
  } catch (e) {
    console.warn('Failed to refresh user data on load:', e.message);
  }

  setupUserHeader();
  setupComposer();
  loadFeed(currentFeedTab);
  loadSuggestions();
});

// Setup Avatars and Sidebar User Card
const setupUserHeader = () => {
  if (!currentUser) return;

  const avatarUrl = getAvatarUrl(currentUser);

  const navAvatar = document.getElementById('navUserAvatar');
  if (navAvatar) {
    navAvatar.innerHTML = `<img src="${avatarUrl}" alt="${currentUser.username}">`;
  }

  const composerAvatar = document.getElementById('composerUserAvatar');
  if (composerAvatar) {
    composerAvatar.innerHTML = `<img src="${avatarUrl}" alt="${currentUser.username}">`;
  }

  const userWidget = document.getElementById('userCardWidget');
  if (userWidget) {
    userWidget.innerHTML = `
      <div class="user-preview" style="margin-bottom: 12px;">
        <div class="user-avatar" style="width: 48px; height: 48px;">
          <img src="${avatarUrl}" alt="${currentUser.username}">
        </div>
        <div class="user-preview-meta">
          <a href="profile.html?id=${currentUser._id}" class="user-preview-name">${escapeHTML(currentUser.username)}</a>
          <span class="user-preview-sub">${escapeHTML(currentUser.email)}</span>
        </div>
      </div>
      <div style="display: flex; gap: 16px; font-size: 0.85rem; color: var(--text-secondary); padding-top: 10px; border-top: 1px solid var(--border-color);">
        <div><strong style="color: var(--text-primary);">${currentUser.followersCount || 0}</strong> Followers</div>
        <div><strong style="color: var(--text-primary);">${currentUser.followingCount || 0}</strong> Following</div>
      </div>
    `;
  }
};

// Post Composer Setup
const setupComposer = () => {
  const imageUrlInput = document.getElementById('postImageUrl');
  const previewContainer = document.getElementById('imagePreviewContainer');
  const previewImg = document.getElementById('imagePreview');
  const removeImgBtn = document.getElementById('removeImgBtn');
  const createPostBtn = document.getElementById('createPostBtn');
  const postContent = document.getElementById('postContent');

  if (imageUrlInput) {
    imageUrlInput.addEventListener('input', () => {
      const url = imageUrlInput.value.trim();
      if (url) {
        previewImg.src = url;
        previewContainer.style.display = 'block';
      } else {
        previewContainer.style.display = 'none';
      }
    });
  }

  if (removeImgBtn) {
    removeImgBtn.addEventListener('click', () => {
      imageUrlInput.value = '';
      previewContainer.style.display = 'none';
    });
  }

  if (createPostBtn) {
    createPostBtn.addEventListener('click', async () => {
      const content = postContent.value.trim();
      const image = imageUrlInput ? imageUrlInput.value.trim() : '';

      if (!content) {
        showToast('Please enter post text', 'error');
        return;
      }

      try {
        createPostBtn.disabled = true;
        createPostBtn.innerHTML = '<span>Publishing...</span>';

        const data = await apiRequest('/posts', {
          method: 'POST',
          body: JSON.stringify({ content, image }),
        });

        if (data.success) {
          showToast('Post published!', 'success');
          postContent.value = '';
          if (imageUrlInput) imageUrlInput.value = '';
          if (previewContainer) previewContainer.style.display = 'none';
          
          // Reload feed to show new post at top
          loadFeed(currentFeedTab);
        }
      } catch (error) {
        showToast(error.message || 'Failed to create post', 'error');
      } finally {
        createPostBtn.disabled = false;
        createPostBtn.innerHTML = '<span>Publish Post</span>';
      }
    });
  }
};

// Switch Feed Tab
const switchFeedTab = (tab) => {
  currentFeedTab = tab;
  document.getElementById('tabFollowing').classList.toggle('active', tab === 'following');
  document.getElementById('tabExplore').classList.toggle('active', tab === 'explore');
  loadFeed(tab);
};

// Load Feed Posts
const loadFeed = async (tab = 'following') => {
  const container = document.getElementById('postsFeedContainer');
  if (!container) return;

  container.innerHTML = '<div class="spinner"></div>';

  try {
    const endpoint = `/posts?type=${tab}`;
    const data = await apiRequest(endpoint);

    if (data.success && data.posts) {
      if (data.posts.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <h3>No posts to show</h3>
            <p style="margin-top: 6px; font-size: 0.9rem;">${tab === 'following' ? 'Posts from people you follow will appear here. Switch to Explore All or follow new users!' : 'Be the first to create a post!'}</p>
          </div>
        `;
        return;
      }

      container.innerHTML = data.posts.map((post) => renderPostCard(post)).join('');
    }
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state">
        <p style="color: var(--like-color);">Error loading posts: ${escapeHTML(error.message)}</p>
      </div>
    `;
  }
};

// Render Single Post Card HTML
const renderPostCard = (post) => {
  const author = post.author || {};
  const avatarUrl = getAvatarUrl(author);
  const isOwnPost = currentUser && currentUser._id === author._id;

  return `
    <div class="post-card" id="post-${post._id}">
      <div class="post-header">
        <div class="post-author">
          <a href="profile.html?id=${author._id}" class="user-avatar">
            <img src="${avatarUrl}" alt="${escapeHTML(author.username)}">
          </a>
          <div class="post-author-info">
            <a href="profile.html?id=${author._id}" class="post-author-name">@${escapeHTML(author.username)}</a>
            <span class="post-time">${timeAgo(post.createdAt)}</span>
          </div>
        </div>
        ${isOwnPost ? `
          <button class="delete-btn" onclick="deletePostHandler('${post._id}')" title="Delete post">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        ` : ''}
      </div>

      <div class="post-content">${escapeHTML(post.content)}</div>

      ${post.image ? `
        <div class="post-media">
          <img src="${post.image}" alt="Post attachment" loading="lazy" onerror="this.style.display='none'">
        </div>
      ` : ''}

      <div class="post-stats-row">
        <div class="post-actions">
          <button class="action-btn ${post.isLiked ? 'liked' : ''}" id="like-btn-${post._id}" onclick="toggleLike('${post._id}', ${post.isLiked})">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="${post.isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            <span id="like-count-${post._id}">${post.likesCount || 0}</span>
          </button>

          <button class="action-btn" onclick="toggleComments('${post._id}')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            <span id="comment-count-${post._id}">${post.commentsCount || 0}</span>
          </button>
        </div>
      </div>

      <!-- Inline Comments Expandable Container -->
      <div class="comments-container" id="comments-container-${post._id}" style="display: none;">
        <div class="comment-input-box">
          <input type="text" id="comment-input-${post._id}" class="form-control" placeholder="Write a comment..." onkeypress="handleCommentKeyPress(event, '${post._id}')">
          <button class="btn btn-primary btn-sm" onclick="submitComment('${post._id}')">Send</button>
        </div>
        <div class="comments-list" id="comments-list-${post._id}">
          <div class="spinner" style="margin: 10px auto;"></div>
        </div>
      </div>
    </div>
  `;
};

// Toggle Like / Unlike Post Dynamic Handler
const toggleLike = async (postId, currentlyLiked) => {
  const likeBtn = document.getElementById(`like-btn-${postId}`);
  const likeCountSpan = document.getElementById(`like-count-${postId}`);
  if (!likeBtn || !likeCountSpan) return;

  const method = currentlyLiked ? 'DELETE' : 'POST';

  try {
    const data = await apiRequest(`/posts/${postId}/like`, { method });

    if (data.success) {
      likeBtn.classList.toggle('liked', data.isLiked);
      likeBtn.setAttribute('onclick', `toggleLike('${postId}', ${data.isLiked})`);
      
      const icon = likeBtn.querySelector('svg');
      if (icon) {
        icon.setAttribute('fill', data.isLiked ? 'currentColor' : 'none');
      }
      
      likeCountSpan.textContent = data.likesCount;
    }
  } catch (error) {
    showToast(error.message || 'Failed to update like', 'error');
  }
};

// Delete Post Handler
const deletePostHandler = async (postId) => {
  if (!confirm('Are you sure you want to delete this post?')) return;

  try {
    const data = await apiRequest(`/posts/${postId}`, { method: 'DELETE' });
    if (data.success) {
      showToast('Post deleted', 'info');
      const card = document.getElementById(`post-${postId}`);
      if (card) {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => card.remove(), 250);
      }
    }
  } catch (error) {
    showToast(error.message || 'Failed to delete post', 'error');
  }
};

// Toggle Comments Accordion
const toggleComments = (postId) => {
  const container = document.getElementById(`comments-container-${postId}`);
  if (!container) return;

  if (container.style.display === 'none') {
    container.style.display = 'block';
    loadComments(postId);
  } else {
    container.style.display = 'none';
  }
};

// Load Comments for a Post
const loadComments = async (postId) => {
  const listEl = document.getElementById(`comments-list-${postId}`);
  if (!listEl) return;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`);
    if (data.success && data.comments) {
      if (data.comments.length === 0) {
        listEl.innerHTML = '<div style="font-size: 0.85rem; color: var(--text-muted); padding: 6px 0;">No comments yet. Start the conversation!</div>';
        return;
      }

      listEl.innerHTML = data.comments.map((c) => {
        const author = c.author || {};
        const isOwnComment = currentUser && currentUser._id === author._id;
        return `
          <div class="comment-item" id="comment-${c._id}">
            <a href="profile.html?id=${author._id}" class="user-avatar" style="width: 28px; height: 28px; font-size: 0.75rem;">
              <img src="${getAvatarUrl(author)}" alt="${escapeHTML(author.username)}">
            </a>
            <div class="comment-body">
              <div class="comment-header">
                <a href="profile.html?id=${author._id}" class="comment-author">@${escapeHTML(author.username)}</a>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="comment-time">${timeAgo(c.createdAt)}</span>
                  ${isOwnComment ? `<button class="delete-btn" onclick="deleteCommentHandler('${c._id}', '${postId}')">✕</button>` : ''}
                </div>
              </div>
              <div class="comment-text">${escapeHTML(c.content)}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (error) {
    listEl.innerHTML = `<div style="color: var(--like-color); font-size: 0.85rem;">Failed to load comments</div>`;
  }
};

// Handle Enter Key in Comment Input
const handleCommentKeyPress = (e, postId) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitComment(postId);
  }
};

// Submit Comment
const submitComment = async (postId) => {
  const input = document.getElementById(`comment-input-${postId}`);
  if (!input) return;

  const content = input.value.trim();
  if (!content) return;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });

    if (data.success) {
      input.value = '';
      const countSpan = document.getElementById(`comment-count-${postId}`);
      if (countSpan) countSpan.textContent = data.commentsCount;
      loadComments(postId);
    }
  } catch (error) {
    showToast(error.message || 'Failed to post comment', 'error');
  }
};

// Delete Comment Handler
const deleteCommentHandler = async (commentId, postId) => {
  try {
    const data = await apiRequest(`/comments/${commentId}`, { method: 'DELETE' });
    if (data.success) {
      const el = document.getElementById(`comment-${commentId}`);
      if (el) el.remove();
      const countSpan = document.getElementById(`comment-count-${postId}`);
      if (countSpan) countSpan.textContent = data.commentsCount;
    }
  } catch (error) {
    showToast(error.message || 'Failed to delete comment', 'error');
  }
};

// Load Recommended Users to Follow
const loadSuggestions = async () => {
  const container = document.getElementById('suggestionsContainer');
  if (!container) return;

  try {
    const data = await apiRequest('/users/suggestions');
    if (data.success && data.suggestions) {
      if (data.suggestions.length === 0) {
        container.innerHTML = '<div style="font-size: 0.85rem; color: var(--text-muted);">No suggestions right now.</div>';
        return;
      }

      container.innerHTML = data.suggestions.map((u) => `
        <div class="suggestion-item" id="suggestion-${u._id}">
          <div class="user-preview">
            <a href="profile.html?id=${u._id}" class="user-avatar" style="width: 36px; height: 36px;">
              <img src="${getAvatarUrl(u)}" alt="${escapeHTML(u.username)}">
            </a>
            <div class="user-preview-meta">
              <a href="profile.html?id=${u._id}" class="user-preview-name">@${escapeHTML(u.username)}</a>
              <span class="user-preview-sub">${u.followersCount} followers</span>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="followFromWidget('${u._id}')">Follow</button>
        </div>
      `).join('');
    }
  } catch (error) {
    container.innerHTML = '<div style="font-size: 0.85rem; color: var(--text-muted);">Could not load suggestions</div>';
  }
};

// Follow User from Suggestions Widget
const followFromWidget = async (targetUserId) => {
  try {
    const data = await apiRequest(`/users/${targetUserId}/follow`, { method: 'POST' });
    if (data.success) {
      showToast(data.message, 'success');
      const item = document.getElementById(`suggestion-${targetUserId}`);
      if (item) item.remove();
      
      // Refresh current user object followers/following count
      const meData = await apiRequest('/auth/me');
      if (meData.success) {
        currentUser = meData.user;
        setStoredUser(currentUser);
        setupUserHeader();
      }
      
      // Reload feed to pull in newly followed user's posts
      if (currentFeedTab === 'following') {
        loadFeed('following');
      }
    }
  } catch (error) {
    showToast(error.message || 'Follow failed', 'error');
  }
};
