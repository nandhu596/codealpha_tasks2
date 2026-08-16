/* ==========================================================================
   MINI SOCIAL MEDIA PLATFORM - PROFILE JS
   ========================================================================== */

let profileUser = null;
let profileUserId = null;

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();

  const urlParams = new URLSearchParams(window.location.search);
  const requestedId = urlParams.get('id');

  const me = getStoredUser();
  profileUserId = requestedId || (me ? me._id : null);

  if (!profileUserId) {
    window.location.href = 'home.html';
    return;
  }

  loadProfileHeader(profileUserId);
  loadUserPosts(profileUserId);
});

// Load User Profile Data
const loadProfileHeader = async (userId) => {
  const container = document.getElementById('profileCardContainer');
  if (!container) return;

  try {
    const data = await apiRequest(`/users/${userId}`);

    if (data.success && data.user) {
      profileUser = data.user;
      const isOwnProfile = currentUser && currentUser._id === profileUser._id;
      const avatarUrl = getAvatarUrl(profileUser);

      container.innerHTML = `
        <div class="profile-banner"></div>
        <div class="profile-header-content">
          <div class="profile-avatar-row">
            <div class="profile-avatar-lg">
              <img src="${avatarUrl}" alt="${escapeHTML(profileUser.username)}">
            </div>
            <div>
              ${isOwnProfile ? `
                <a href="edit-profile.html" class="btn btn-secondary btn-sm">Edit Profile</a>
              ` : `
                <button id="profileFollowBtn" class="btn ${profileUser.isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="toggleProfileFollow('${profileUser._id}')">
                  ${profileUser.isFollowing ? 'Unfollow' : 'Follow'}
                </button>
              `}
            </div>
          </div>

          <h2 class="profile-name">@${escapeHTML(profileUser.username)}</h2>
          <div class="profile-handle">${escapeHTML(profileUser.email || '')}</div>
          
          <div class="profile-bio">${escapeHTML(profileUser.bio || 'No bio written yet.')}</div>

          <div class="profile-stats">
            <div class="stat-item" id="postsCountItem">
              <span class="stat-num" id="statPostsCount">0</span>
              <span class="stat-label">Posts</span>
            </div>
            <div class="stat-item" onclick="openUserModal('followers', '${profileUser._id}')">
              <span class="stat-num" id="statFollowersCount">${profileUser.followersCount || 0}</span>
              <span class="stat-label">Followers</span>
            </div>
            <div class="stat-item" onclick="openUserModal('following', '${profileUser._id}')">
              <span class="stat-num" id="statFollowingCount">${profileUser.followingCount || 0}</span>
              <span class="stat-label">Following</span>
            </div>
          </div>
        </div>
      `;
    }
  } catch (error) {
    container.innerHTML = `<div class="empty-state" style="color: var(--like-color);">Failed to load profile: ${escapeHTML(error.message)}</div>`;
  }
};

// Toggle Follow / Unfollow from Profile Header
const toggleProfileFollow = async (targetId) => {
  const followBtn = document.getElementById('profileFollowBtn');
  if (!followBtn || !profileUser) return;

  const isFollowing = profileUser.isFollowing;
  const method = isFollowing ? 'DELETE' : 'POST';

  try {
    followBtn.disabled = true;
    const data = await apiRequest(`/users/${targetId}/follow`, { method });

    if (data.success) {
      profileUser.isFollowing = data.isFollowing;
      profileUser.followersCount = data.followersCount;

      followBtn.className = `btn ${data.isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm`;
      followBtn.textContent = data.isFollowing ? 'Unfollow' : 'Follow';

      const statFollowers = document.getElementById('statFollowersCount');
      if (statFollowers) statFollowers.textContent = data.followersCount;

      showToast(data.message, 'success');
    }
  } catch (error) {
    showToast(error.message || 'Follow action failed', 'error');
  } finally {
    followBtn.disabled = false;
  }
};

// Load Posts Created by Profile User
const loadUserPosts = async (userId) => {
  const container = document.getElementById('userPostsFeed');
  if (!container) return;

  try {
    const data = await apiRequest(`/posts?user=${userId}`);

    if (data.success && data.posts) {
      const postsCountEl = document.getElementById('statPostsCount');
      if (postsCountEl) postsCountEl.textContent = data.posts.length;

      if (data.posts.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <h3>No posts published yet</h3>
          </div>
        `;
        return;
      }

      container.innerHTML = data.posts.map((post) => renderPostCard(post)).join('');
    }
  } catch (error) {
    container.innerHTML = `<div class="empty-state" style="color: var(--like-color);">Failed to load user posts</div>`;
  }
};

// Open Followers or Following List Modal
const openUserModal = async (type, userId) => {
  const modal = document.getElementById('userListModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  if (!modal || !title || !body) return;

  title.textContent = type === 'followers' ? 'Followers' : 'Following';
  body.innerHTML = '<div class="spinner"></div>';
  modal.classList.add('active');

  try {
    const endpoint = `/users/${userId}/${type}`;
    const data = await apiRequest(endpoint);

    const list = type === 'followers' ? data.followers : data.following;

    if (!list || list.length === 0) {
      body.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px;">No ${type} found.</div>`;
      return;
    }

    body.innerHTML = list.map((user) => `
      <div class="suggestion-item">
        <div class="user-preview">
          <a href="profile.html?id=${user._id}" class="user-avatar" style="width: 40px; height: 40px;">
            <img src="${getAvatarUrl(user)}" alt="${escapeHTML(user.username)}">
          </a>
          <div class="user-preview-meta">
            <a href="profile.html?id=${user._id}" class="user-preview-name">@${escapeHTML(user.username)}</a>
            <span class="user-preview-sub">${escapeHTML(user.bio || '')}</span>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    body.innerHTML = `<div style="color: var(--like-color); text-align: center;">Error: ${escapeHTML(error.message)}</div>`;
  }
};

// Close Modal Window
const closeUserModal = () => {
  const modal = document.getElementById('userListModal');
  if (modal) modal.classList.remove('active');
};
