const store = require("./utils/store");

App({
  globalData: {
    currentUser: {
      id: "teacher_001",
      role: "teacher"
    }
  },

  onLaunch() {
    store.ensureSeedData();
  }
});
