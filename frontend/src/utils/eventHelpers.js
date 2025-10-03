// Utility functions for dashboard refresh events
export const triggerDashboardRefresh = () => {
  console.log('🔄 Triggering dashboard refresh...');
  window.dispatchEvent(new CustomEvent('dashboardRefresh'));
};

export const triggerLectureUpdate = () => {
  console.log('📝 Triggering lecture update notification...');
  window.dispatchEvent(new CustomEvent('lectureDataUpdated'));
};

// Listen for refresh events (for debugging)
export const setupEventListeners = () => {
  window.addEventListener('dashboardRefresh', () => {
    console.log('📊 Dashboard refresh event received');
  });
  
  window.addEventListener('lectureDataUpdated', () => {
    console.log('📚 Lecture data updated event received');
  });
};