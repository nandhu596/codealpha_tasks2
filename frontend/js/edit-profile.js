/* ==========================================================================
   MINI SOCIAL MEDIA PLATFORM - EDIT PROFILE JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();

  let user = getStoredUser();

  try {
    const data = await apiRequest('/auth/me');
    if (data.success) {
      user = data.user;
      setStoredUser(user);
    }
  } catch (e) {
    console.warn('Failed to fetch user data:', e.message);
  }

  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  const usernameInput = document.getElementById('editUsername');
  const profileImageInput = document.getElementById('editProfileImage');
  const bioInput = document.getElementById('editBio');
  const avatarPreview = document.getElementById('avatarPreview');
  const editProfileForm = document.getElementById('editProfileForm');
  const saveBtn = document.getElementById('saveProfileBtn');

  // Prefill Form Fields
  if (usernameInput) usernameInput.value = user.username || '';
  if (profileImageInput) profileImageInput.value = user.profileImage || '';
  if (bioInput) bioInput.value = user.bio || '';
  if (avatarPreview) avatarPreview.src = getAvatarUrl(user);

  // Live Image Preview Update
  if (profileImageInput && avatarPreview) {
    profileImageInput.addEventListener('input', () => {
      const url = profileImageInput.value.trim();
      avatarPreview.src = url || getAvatarUrl({ username: usernameInput.value || 'User' });
    });
  }

  // Submit Handler
  if (editProfileForm) {
    editProfileForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = usernameInput.value.trim();
      const profileImage = profileImageInput.value.trim();
      const bio = bioInput.value.trim();

      if (!username || username.length < 3) {
        showToast('Username must be at least 3 characters', 'error');
        return;
      }

      try {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span>Saving...</span>';

        const data = await apiRequest(`/users/${user._id}`, {
          method: 'PUT',
          body: JSON.stringify({ username, profileImage, bio }),
        });

        if (data.success) {
          setStoredUser(data.user);
          showToast('Profile updated successfully!', 'success');
          setTimeout(() => {
            window.location.href = 'profile.html';
          }, 600);
        }
      } catch (error) {
        showToast(error.message || 'Failed to update profile', 'error');
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<span>Save Changes</span>';
      }
    });
  }
});
