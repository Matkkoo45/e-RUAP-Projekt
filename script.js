document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("predictionForm");
  const modal = document.getElementById("predictionResultModal");
  const predictionMessage = document.getElementById("predictionMessage");
  const closeModal = document.querySelector(".close");

  if (!form) {
    console.error("Form not found!");
    return;
  }

  const proxyUrl = "http://localhost:3000/proxy";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);

    const formattedData = {
      user_id: 1,
      age: parseInt(formData.get("age")),
      gender: String(formData.get("gender")),
      occupation: String(formData.get("occupation")),
      daily_screen_time_hours: parseFloat(
        formData.get("daily_screen_time_hours"),
      ),
      phone_usage_before_sleep_minutes: parseInt(
        formData.get("phone_usage_before_sleep_minutes"),
      ),
      sleep_duration_hours: parseFloat(formData.get("sleep_duration_hours")),
      sleep_quality_score: parseFloat(formData.get("sleep_quality_score")),
      caffeine_intake_cups: parseInt(formData.get("caffeine_intake_cups")),
      physical_activity_minutes: parseInt(
        formData.get("physical_activity_minutes"),
      ),
      notifications_received_per_day: parseInt(
        formData.get("notifications_received_per_day"),
      ),
      stress_level: 0,
      mental_fatigue_score: 0,
    };

    const requestBody = {
      Inputs: {
        input1: [formattedData],
      },
      GlobalParameters: {},
    };

    console.log("📤 Sending:", JSON.stringify(requestBody, null, 2));

    try {
      const response = await axios.post(proxyUrl, requestBody, {
        headers: { "Content-Type": "application/json" },
      });

      console.log("✅ Server Response:", response.data);

      let predictedScore =
        response.data?.Results?.WebServiceOutput0?.[0]?.["Scored Labels"] ??
        response.data?.Results?.output1?.[0]?.["Scored Labels"] ??
        response.data?.Results?.["output1"]?.[0]?.["mental_fatigue_score"] ??
        response.data?.[0]?.["Scored Labels"] ??
        null;

      console.log("🎯 Predicted Mental Fatigue Score:", predictedScore);

      if (predictedScore !== undefined && predictedScore !== null) {
        const score = parseFloat(predictedScore).toFixed(2);
        let level = "";
        let color = "";

        if (score <= 3) {
          level = "Low 🟢";
          color = "green";
        } else if (score <= 6) {
          level = "Moderate 🟡";
          color = "orange";
        } else {
          level = "High 🔴";
          color = "red";
        }

        predictionMessage.innerHTML = `
                    Predicted Mental Fatigue Score: <strong>${score}</strong><br>
                    Level: <strong style="color:${color}">${level}</strong>
                `;
        predictionMessage.style.color = "";
      } else {
        console.warn(
          "⚠️ Full response:",
          JSON.stringify(response.data, null, 2),
        );
        predictionMessage.innerHTML =
          "⚠️ No prediction returned. Check console for full response.";
        predictionMessage.style.color = "orange";
      }

      modal.style.display = "flex";
    } catch (error) {
      console.error("❌ Request failed:", error);
      const errMsg = error.response?.data
        ? JSON.stringify(error.response.data)
        : error.message;
      predictionMessage.innerHTML = `❌ Error: ${errMsg}`;
      predictionMessage.style.color = "red";
      modal.style.display = "flex";
    }
  });

  closeModal.addEventListener("click", function () {
    modal.style.display = "none";
  });

  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });
});
