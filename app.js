let globalEarthquakes = [];

window.addEventListener('DOMContentLoaded', async () => {
    // 1. Load Live USGS Earthquakes into Table
    try {
        const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson');
        const data = await response.json();
        globalEarthquakes = data.features;
        
        const tbody = document.getElementById('quake-table-body');
        tbody.innerHTML = ""; 

        globalEarthquakes.forEach(quake => {
            const place = quake.properties.place;
            const magnitude = quake.properties.mag.toFixed(1);
            const timeString = new Date(quake.properties.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const depth = quake.geometry.coordinates[2].toFixed(1) + " km";

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${timeString}<br><small style="font-size:10px">${place}</small></td>
                <td>${magnitude}</td>
                <td>${depth}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading live seismic data', error);
        document.getElementById('quake-table-body').innerHTML = `<tr><td colspan="3">Failed to load live USGS feed.</td></tr>`;
    }

    // 2. Load Emergency Infrastructure Hub Statuses
    loadInfrastructureHubs();
});

async function loadInfrastructureHubs() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        const statusList = document.getElementById('status-list');
        statusList.innerHTML = "";

        data.hubs.forEach(hub => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span><span class="dot ${hub.status}"></span> <strong>${hub.name}</strong> <small>(${hub.region})</small></span> 
                <span style="font-size: 11px;">[View Status ▾]</span>
            `;
            li.onclick = () => showHubDetails(hub);
            statusList.appendChild(li);
        });
    } catch (e) {
        console.error("Error loading infrastructure hubs", e);
        document.getElementById('status-list').innerHTML = "<li>Failed to load emergency hubs. Check local server.</li>";
    }
}

function showHubDetails(hub) {
    const drawer = document.getElementById('facility-drawer');
    const title = document.getElementById('drawer-title');
    const content = document.getElementById('drawer-content');
    
    drawer.style.display = 'block';
    title.textContent = `Status Report: ${hub.name}`;
    
    let statusColorText = hub.status.toUpperCase();
    
    content.innerHTML = `
        <ul>
            <li><strong>Operational Status:</strong> <span style="font-weight:bold; color:${hub.status === 'critical' ? '#ff4d4d' : hub.status === 'warning' ? '#cc9900' : '#4caf50'}">${statusColorText}</span></li>
            <li><strong>Capacity / Readiness:</strong> ${hub.capacity}</li>
            <li><strong>Active Emergency Resources:</strong> ${hub.resources.join(', ')}</li>
        </ul>
    `;
}

function toggleLowBandwidth() {
    const body = document.getElementById('body-element');
    const btn = document.getElementById('bandwidth-toggle');
    body.classList.toggle('low-bandwidth');
    btn.textContent = body.classList.contains('low-bandwidth') ? 'OFF' : 'ON';
}

async function copyRawData() {
    try {
        const format = document.getElementById('data-format').value;
        let textToCopy = format === 'json' ? JSON.stringify(globalEarthquakes, null, 2) : 
            globalEarthquakes.map(q => `Time: ${new Date(q.properties.time).toISOString()} | Mag: ${q.properties.mag} | Place: ${q.properties.place}`).join('\n');

        await navigator.clipboard.writeText(textToCopy);
        const check = document.getElementById('copy-check');
        check.style.color = 'green';
        setTimeout(() => check.style.color = 'inherit', 2000);
    } catch (err) {
        alert('Failed to copy data');
    }
}

function shareWhatsApp() {
    const text = encodeURIComponent("URGENT: Checking latest emergency hub statuses via QuakeData portal.");
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
}

function shareTelegram() {
    const text = encodeURIComponent("URGENT: Checking latest emergency hub statuses via QuakeData portal.");
    window.open(`https://t.me/share/url?url=&text=${text}`, '_blank');
}