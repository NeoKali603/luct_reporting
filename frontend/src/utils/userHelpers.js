// utils/userHelpers.js
export const getStoredUser = () => {
  try {
    const userData = localStorage.getItem('user');
    if (!userData || userData === 'undefined' || userData === 'null') {
      return null;
    }
    return JSON.parse(userData);
  } catch (error) {
    console.error('Error parsing user data:', error);
    // Clear invalid data
    localStorage.removeItem('user');
    return null;
  }
};

export const getUserRole = () => {
  const user = getStoredUser();
  return user?.role || null;
};