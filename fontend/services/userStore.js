let currentUser = null;

export const userStore = {
  getUser: () => currentUser,
  setUser: (user) => {
    currentUser = user;
    console.log('User set to:', currentUser);
  },
  clearUser: () => {
    currentUser = null;
  },
  isLoggedIn: () => !!currentUser,
};
