import React, { useEffect } from "react";

function sendNotification() {
  if ("Notification" in window) {
    if (Notification.permission === "granted") {
      new Notification("Daily Practice Reminder", {
        body: "It's time to practice your language lesson! 📚",
        icon: "/icon.png"
      });
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          new Notification("Daily Practice Reminder", {
            body: "It's time to practice your language lesson! 📚",
            icon: "/icon.png"
          });
        }
      });
    }
  }
}

const DailyReminder = () => {
  useEffect(() => {
    sendNotification();
  }, []);

  return (
    <div className="daily-reminder">
      <span className="reminder-icon" role="img" aria-label="bell">🔔</span>
      <span style={{ marginLeft: 8, color: "#3ddc91", fontWeight: 600 }}>
        Daily reminder activated: You may get a browser notification!
      </span>
    </div>
  );
};

export default DailyReminder;