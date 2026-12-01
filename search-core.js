// ตัวค้นหากลาง ใช้ร่วมกันทั้งหน้าที่เที่ยวและหน้าอาหาร — ต้องโหลดต่อจาก places-data.js หรือ food-data.js
(function () {
  var STEP = 2; // จำนวนรายการที่แสดงตอนแรก และที่เพิ่มทุกครั้งที่กด "แสดงเพิ่มเติม"
  var DISTRICTS = ["เมืองประจวบคีรีขันธ์", "กุยบุรี", "ทับสะแก", "บางสะพาน", "บางสะพานน้อย", "ปราณบุรี", "หัวหิน", "สามร้อยยอด"];

  var NOIMG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#d1e2d7"/>' +
    '<text x="300" y="210" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#315b4b">ยังไม่มีรูปภาพ</text></svg>');

  var isFood = document.body.dataset.page === "food";
  var DATA = window.SEARCH_ITEMS || [];
  var $ = function (id) { return document.getElementById(id); };
  var q = $("q"), dist = $("district"), form = $("searchForm"), out = $("results"),
      count = $("count"), moreWrap = $("moreWrap"), moreBtn = $("moreBtn");
  var rows = [], shown = 0;

  function card(d) {
    var e = encodeURIComponent(d.map);
    var link = "https://www.google.com/maps/search/?api=1&query=" + e;
    var photo = '<img class="result-photo" src="' + (d.img || NOIMG) + '" alt="' + d.name + '" loading="lazy">';
    var info = '<h3 class="h5 mb-1">' + d.name + "</h3>" +
      '<p class="mb-2"><span class="badge text-bg-success">อ.' + d.district + "</span>" +
      (d.type ? ' <span class="badge text-bg-light border">' + d.type + "</span>" : "") + "</p>" +
      '<p class="small mb-3">' + d.desc + "</p>" +
      '<a class="btn btn-sm btn-outline-success" href="' + link + '" target="_blank" rel="noopener">เปิดใน Google Maps</a>';
    var body = '<div class="row g-0"><div class="col-md-7">' + photo + "</div>" +
      '<div class="col-md-5"><div class="map-box">' +
      '<iframe src="https://maps.google.com/maps?q=' + e + '&z=14&output=embed" loading="lazy" title="แผนที่ ' + d.name + '"></iframe>' +
      '<a href="' + link + '" target="_blank" rel="noopener" aria-label="เปิด ' + d.name + ' ใน Google Maps"></a></div></div></div>' +
      '<div class="p-3">' + info + "</div>";
    return '<div class="col-12"><article class="result-item border rounded-3 bg-white overflow-hidden">' + body + "</article></div>";
  }

  // วาดการ์ดตั้งแต่ลำดับ from ถึง shown (การกด "แสดงเพิ่มเติม" จะเพิ่มต่อท้าย ไม่โหลดการ์ดเดิมซ้ำ)
  function draw(from) {
    out.insertAdjacentHTML("beforeend", rows.slice(from, shown).map(card).join(""));
    var left = rows.length - shown;
    moreWrap.hidden = left <= 0;
    moreBtn.textContent = "แสดงเพิ่มเติม (อีก " + left + " รายการ)";
    count.textContent = rows.length ? "พบ " + rows.length + " รายการ (แสดง " + Math.min(shown, rows.length) + ")" : "";
  }

  function search() {
    var k = q.value.trim().toLowerCase();
    rows = DATA.filter(function (d) {
      return (!dist.value || d.district === dist.value) &&
        (!k || (d.name + d.desc + d.district).toLowerCase().indexOf(k) > -1);
    });
    shown = Math.min(STEP, rows.length);
    out.innerHTML = rows.length ? "" :
      '<div class="col-12"><div class="alert alert-warning mb-0">ยังไม่พบข้อมูลที่ตรงกับการค้นหา ลองเลือก "ทุกอำเภอ" หรือเปลี่ยนคำค้นหา</div></div>';
    draw(0);
  }

  dist.innerHTML = '<option value="">ทุกอำเภอ</option>' +
    DISTRICTS.map(function (x) { return "<option>" + x + "</option>"; }).join("");
  dist.addEventListener("change", search);
  q.addEventListener("input", search);
  form.addEventListener("submit", function (e) { e.preventDefault(); search(); });
  form.addEventListener("reset", function () { setTimeout(search, 0); });
  moreBtn.addEventListener("click", function () { var old = shown; shown = Math.min(shown + STEP, rows.length); draw(old); });
  // รูปที่หาไฟล์ไม่เจอ ให้ใช้ภาพแทนที่
  out.addEventListener("error", function (e) {
    if (e.target.tagName === "IMG" && e.target.getAttribute("src") !== NOIMG) e.target.src = NOIMG;
  }, true);

  search();
})();
