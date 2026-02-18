const API_BASE = "https://corsproxy.io/?https://cambo-gazetteer.manethpak.dev/api/v1";

const provinceSelect = document.getElementById("province");
const districtSelect = document.getElementById("district");
const communeSelect = document.getElementById("commune");
const villageSelect = document.getElementById("village");

window.addEventListener("DOMContentLoaded", async () => {
  await loadProvinces();
});

//  LOAD PROVINCES
async function loadProvinces() {
  try {
    const res = await fetch(`${API_BASE}/provinces`);
    const data = await res.json();

    const provinces =
      Array.isArray(data.data) ? data.data :
      Array.isArray(data.data?.data) ? data.data.data :
      [];

    provinceSelect.innerHTML = `<option value="">Select Province</option>`;

    provinces.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name_kh || p.name_en || p.name;
      provinceSelect.appendChild(opt);
    });
  } catch (err) {
    console.error("Failed to load provinces:", err);
  }
}

// PROVINCE CHANGE (THIS WAS MISSING)
provinceSelect.addEventListener("change", async () => {
  resetSelect(districtSelect, "Select District");
  resetSelect(communeSelect, "Select Commune");
  resetSelect(villageSelect, "Select Village");

  if (!provinceSelect.value) return;

  districtSelect.disabled = false;

  const res = await fetch(`${API_BASE}/districts?province_id=${provinceSelect.value}`);
  const data = await res.json();

  const districts =
    Array.isArray(data.data) ? data.data :A
    Array.isArray(data.data?.data) ? data.data.data :
    [];

  districts.forEach((d) => {
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = d.name_kh || d.name_en || d.name;
    districtSelect.appendChild(opt);
  });
});

districtSelect.addEventListener("change", async () => {
  resetSelect(communeSelect, "Select Commune");
  resetSelect(villageSelect, "Select Village");

  if (!districtSelect.value) return;

  communeSelect.disabled = false;

  const res = await fetch(`${API_BASE}/communes?district_id=${districtSelect.value}`);
  const data = await res.json();

  const communes =
    Array.isArray(data.data) ? data.data :
    Array.isArray(data.data?.data) ? data.data.data :
    [];

  communes.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name_kh || c.name_en || c.name;
    communeSelect.appendChild(opt);
  });
});


// Commune change
communeSelect.addEventListener("change", async () => {
  resetSelect(villageSelect, "Select Village");

  if (!communeSelect.value) return;

  villageSelect.disabled = false;

  // Try common query param names (APIs differ here)
  const urls = [
    `${API_BASE}/villages?commune_id=${communeSelect.value}`,
    `${API_BASE}/villages?commune=${communeSelect.value}`,
    `${API_BASE}/villages?communeId=${communeSelect.value}`,
  ];

  try {
    let villages = [];

    for (const url of urls) {
      console.log("Trying villages URL:", url);
      const res = await fetch(url);
      console.log("Villages status:", res.status);

      const data = await res.json();
      console.log("RAW villages response:", data);

      villages =
        Array.isArray(data.data) ? data.data :
        Array.isArray(data.data?.data) ? data.data.data :
        Array.isArray(data.villages) ? data.villages :
        [];

      console.log("Parsed villages length:", villages.length);

      if (villages.length > 0) break; // stop when we find data
    }

    villages.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.id;
      opt.textContent = v.name_kh || v.name_en || v.name;
      villageSelect.appendChild(opt);
    });

    if (villages.length === 0) {
      alert("Village list is empty. Check Console → RAW villages response.");
    }
  } catch (err) {
    console.error("Failed to load villages:", err);
    alert("Failed to load villages. Check console.");
  }
});



function resetSelect(select, label = "Select") {
  select.innerHTML = `<option value="">${label}</option>`;
  select.disabled = true;
}
