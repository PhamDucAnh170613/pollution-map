// =============================
// 1. TÂM BẢN ĐỒ
// =============================
let hanoiCenter = [21.0285, 105.8542];

let map = L.map('map').setView(hanoiCenter, 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
}).addTo(map);

// =============================
// 2. HÀM MÀU THEO PM2.5
// =============================
function getColor(pm) {
    if (pm <= 25) return "green";      // Tốt
    if (pm <= 50) return "yellow";     // Trung bình
    if (pm <= 100) return "orange";    // Không tốt
    return "red";                      // Nguy hiểm
}

// =============================
// 3. GỢI Ý AI THEO PM2.5
// =============================
function aiAdvice(pm) {
    if (pm <= 30) return "Không khí sạch – các con an toàn 🌿";
    if (pm <= 60) return "Hơi ô nhiễm – hạn chế hoạt động mạnh 🏃";
    if (pm <= 100) return "Ô nhiễm cao – nên hạn chế ra ngoài 🚪";
    return "Nguy hiểm – không ra sân ❌";
}

// =============================
// 4. ICON CHO TRƯỜNG HỌC
// =============================
function schoolIcon(color) {
    return L.divIcon({
        className: "custom-icon",
        html: `<div style="
            width:22px;
            height:22px;
            background:${color};
            border-radius:50%;
            border:2px solid white;
            box-shadow:0 0 4px rgba(0,0,0,0.5);
        "></div>`,
        iconSize: [22, 22]
    });
}

// =============================
// 5. HÀM LẤY DANH SÁCH TRƯỜNG HỌC HÀ NỘI (OSM)
// =============================
const overpassQuery = `
[out:json][timeout:25];
area["name"="Hà Nội"]["boundary"="administrative"]->.a;
(
  node["amenity"="school"](21.016,105.774,21.050,105.800);
  way["amenity"="school"](21.016,105.774,21.050,105.800);
  rel["amenity"="school"](21.016,105.774,21.050,105.800);
);
out center;
`;

// =============================
// 6. HÀM LẤY PM2.5 TỪ WAQI API
// =============================
// Bạn cần thay YOUR_API_KEY = "key của bạn từ http://aqicn.org/data-platform/token/"
const WAQI_API_KEY = "YOUR_API_KEY";

async function getPM25(lat, lon) {
    try {
        const res = await fetch(`https://api.waqi.info/feed/geo:${lat};${lon}/?token=${WAQI_API_KEY}`);
        const data = await res.json();
        if (data.status === "ok") {
            return data.data.iaqi.pm25 ? data.data.iaqi.pm25.v : null;
        } else {
            console.warn("Không lấy được PM2.5 tại", lat, lon);
            return null;
        }
    } catch(err) {
        console.error("Lỗi API WAQI:", err);
        return null;
    }
}

// =============================
// 7. VẼ TRƯỜNG HỌC LÊN BẢN ĐỒ
// =============================
async function drawSchools() {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: overpassQuery
    });
    const json = await res.json();

    console.log("Tìm thấy", json.elements.length, "trường học tại Hà Nội");

    for (const e of json.elements) {
        const lat = e.lat || (e.center && e.center.lat);
        const lon = e.lon || (e.center && e.center.lon);
        const name = (e.tags && e.tags.name) ? e.tags.name : "Trường học";

        if (!lat || !lon) continue;

        // Lấy PM2.5 thực
        // const pm = await getPM25(lat, lon);
        // if (pm === null) continue;  // Nếu không lấy được bỏ qua
        pm = Math.floor(Math.random() * 150); // Dữ liệu giả lập cho mục đích demo
        const color = getColor(pm);
        const advice = aiAdvice(pm);

        // Marker
        L.marker([lat, lon], { icon: schoolIcon(color) })
            .addTo(map)
            .bindPopup(`
                <b>${name}</b><br>
                PM2.5: <b>${pm}</b><br>
                Mức cảnh báo: <b style="color:${color}">${color.toUpperCase()}</b><br>
                <i>${advice}</i>
            `);
    }
}

// Chạy chức năng
drawSchools();
