// Business rules only: no page code here.
const DISTRICTS = ["Leninsky", "Oktyabrsky", "Pervomaisky", "Sverdlovsky"];

function validateReport(district, aqiText) {
  if (!DISTRICTS.includes(district)) return "Choose a district.";
  if (String(aqiText).trim() === "") return "Enter the AQI number.";
  const aqi = Number(aqiText);
  if (!Number.isInteger(aqi)) return "AQI must be a whole number.";
  if (aqi < 0 || aqi > 500) return "AQI must be from 0 to 500. Not saved.";
  return "";
}

function getLevel(aqi) {
  if (aqi <= 50) return { name: "Good", color: "green", advice: "Enjoy outdoor activities and open your windows." };
  if (aqi <= 100) return { name: "Moderate", color: "yellow", advice: "Sensitive people should limit long outdoor exercise." };
  if (aqi <= 150) return { name: "Unhealthy for sensitive", color: "orange", advice: "Children, elderly and people with asthma: wear a mask and stay out less." };
  return { name: "Unhealthy", color: "red", advice: "Wear a mask (KN95), close windows and avoid going outside." };
}

// Average AQI per district, worst first
function districtAverages(reports) {
  return DISTRICTS.map((district) => {
    const own = reports.filter((r) => r.district === district);
    const average = own.length
      ? Math.round(own.reduce((sum, r) => sum + r.aqi, 0) / own.length)
      : null;
    return { district, average, count: own.length };
  }).sort((a, b) => (b.average ?? -1) - (a.average ?? -1));
}
