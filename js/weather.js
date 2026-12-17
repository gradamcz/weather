// External JavaScript for weather site
// George A updated 2026

/* -------------------------------------------------------
   IMAGE SWAP + PRELOAD
------------------------------------------------------- */

// Swap image function
function swapImage(imageSrc) {
  const imageBox = document.getElementById("change-image");
  if (imageBox) imageBox.src = imageSrc;
}

// Preload images for faster swapping
const swapImageURLs = [
  "https://cdn.star.nesdis.noaa.gov/GOES16/ABI/GIFS/GOES16-CONUS-GEOCOLOR-625x375.gif",
  "https://cdn.star.nesdis.noaa.gov/GOES16/ABI/CONUS/10/625x375.jpg",
  "https://s.w-x.co/staticmaps/wu/wxtype/county_loc/pie/animate.png",
  "https://kubrick.htvapps.com/htv-prod-media.s3.amazonaws.com/images/dynamic/wbbh/nbc2_watervapor_web.jpg?crop=1xw:1xh;center,top&resize=900:*",
  "https://www.weather.gov/images/tbw/graphicast/Today.png",
  "https://www.weather.gov/images/tbw/graphicast/Tonight.png",
  "https://www.weather.gov/images/tbw/graphicast/Tomorrow.png",
  "https://www.wpc.ncep.noaa.gov/qpf/p120i.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/allfcsts_loop_ndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/91fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/92fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/93fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/94fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/95fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/96fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/98fndfd.gif",
  "https://www.wpc.ncep.noaa.gov/basicwx/99fndfd.gif"
];

swapImageURLs.forEach(url => {
  const img = new Image();
  img.src = url;
});

/* -------------------------------------------------------
   SERVICE WORKER
------------------------------------------------------- */

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("sw-ORIG.js")
    .then(() => console.log("Service worker registered"))
    .catch(err => console.log("Service worker not registered", err));
}

/* -------------------------------------------------------
   DATE RANGE DISPLAY LOGIC
------------------------------------------------------- */

function showDateDivsByMonth() {
  const dateDivs = document.querySelectorAll(".DateDiv");
  const currentMonth = new Date().getMonth() + 1;

  dateDivs.forEach(div => {
    const rangeText = div.querySelector(".DateRange")?.textContent;
    if (!rangeText) return;

    const [dtFrom, dtTo] = rangeText.split(" to ").map(Number);

    if (currentMonth >= dtFrom && currentMonth <= dtTo) {
      div.style.display = "block";
    }
  });
}

document.addEventListener("DOMContentLoaded", showDateDivsByMonth);

/* -------------------------------------------------------
   PWA INSTALLATION — STATE MACHINE REFACTOR
------------------------------------------------------- */

const states = {
  CHECKING: "checking",
  STANDALONE: "standalone",
  INSTALL_AVAILABLE: "install_available",
  INSTALL_BLOCKED: "install_blocked",
  INSTALLING: "installing",
  INSTALLED: "installed"
};

let currentState = states.CHECKING;
let deferredPrompt = null;

const installButton = document.getElementById("install-button-main");
const fallbackBanner = document.getElementById("manual-install-banner");

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone
  );
}

function transition(nextState) {
  currentState = nextState;
  renderUI(nextState);
}

function renderUI(state) {
  switch (state) {
    case states.STANDALONE:
      hideInstallButton();
      hideFallbackBanner();
      break;

    case states.INSTALL_AVAILABLE:
      showInstallButton();
      hideFallbackBanner();
      break;

    case states.INSTALL_BLOCKED:
      hideInstallButton();
      showFallbackBanner();
      break;

    case states.INSTALLING:
      hideInstallButton();
      hideFallbackBanner();
      break;

    case states.INSTALLED:
      hideInstallButton();
      hideFallbackBanner();
      break;
  }
}

function showInstallButton() {
  if (installButton) installButton.style.display = "block";
}

function hideInstallButton() {
  if (installButton) installButton.style.display = "none";
}

function showFallbackBanner() {
  if (fallbackBanner) fallbackBanner.style.display = "block";
}

function hideFallbackBanner() {
  if (fallbackBanner) fallbackBanner.style.display = "none";
}

/* -------------------------------------------------------
   EVENT HANDLERS
------------------------------------------------------- */

// Browser says install is available
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  transition(states.INSTALL_AVAILABLE);
});

// User clicks install button
if (installButton) {
  installButton.addEventListener("click", () => {
    transition(states.INSTALLING);
    deferredPrompt.prompt();

    deferredPrompt.userChoice.then(choice => {
      deferredPrompt = null;
      console.log(
        choice.outcome === "accepted"
          ? "User accepted install"
          : "User dismissed install"
      );
    });
  });
}

// App was installed
window.addEventListener("appinstalled", () => {
  console.log("PWA installed successfully!");
  transition(states.INSTALLED);
});

// Initial load
window.addEventListener("DOMContentLoaded", () => {
  if (isStandalone()) {
    transition(states.STANDALONE);
    return;
  }

  // Wait to see if beforeinstallprompt fires
  setTimeout(() => {
    if (currentState === states.CHECKING) {
      transition(states.INSTALL_BLOCKED);
    }
  }, 1500);
});

/* -------------------------------------------------------
   MOVED FROM index.html: PAGE FEATURES
------------------------------------------------------- */
function initializeWeatherPage() {
  // ===== SUNRISE AND SUNSET =====
const latitude  = 26.9342;
      const longitude = -82.0890;

      const times = window.SunCalc ? SunCalc.getTimes(new Date(), latitude, longitude) : null;
      const tz = 'America/New_York';

      function formatTime(date) {
      return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: tz
      }).format(date);
      }

      if (times) {
      const sunrise      = formatTime(times.sunrise);
      const sunset       = formatTime(times.sunset);
      const civilSunrise = formatTime(times.dawn);
      const civilSunset  = formatTime(times.dusk);

      document.getElementById('sun-times').innerHTML =
      `Sunrise: ${sunrise} &nbsp;&nbsp; Sunset: ${sunset}<br>` +
      `Civil Sunrise: ${civilSunrise} &nbsp;&nbsp; Civil Sunset: ${civilSunset}`;
      } else {
        document.getElementById('sun-times').textContent = 'Sunrise and sunset times unavailable.';
      }

  // ===== NOAA MARINE FORECAST AND ALERTS =====
// NOAA GMZ836: forecast and alerts independently degrade if either API fails.
        async function loadMarineForecast() {
          const container = document.getElementById('marine-forecast');
          const forecastUrl = 'https://api.weather.gov/zones/forecast/GMZ836/forecast';
          const alertsUrl = 'https://api.weather.gov/alerts/active/zone/GMZ836';
          // Browsers set User-Agent themselves; fetch() cannot override it.
          const options = { headers: { Accept: 'application/geo+json' } };

          function escapeHtml(value) {
            return String(value ?? '').replace(/[&<>"']/g, char => ({
              '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[char]);
          }

          async function getJson(url) {
            const response = await fetch(url, options);
            if (!response.ok) throw new Error(`NOAA API HTTP ${response.status}`);
            return response.json();
          }

          const [forecastResult, alertsResult] = await Promise.allSettled([
            getJson(forecastUrl),
            getJson(alertsUrl)
          ]);

          let forecastHtml = '';
          let alertsHtml = '';

          if (forecastResult.status === 'fulfilled') {
            try {
              const props = forecastResult.value.properties;
              const periods = props.periods || [];
              const zoneId = escapeHtml(props.zone?.split('/').pop() || 'GMZ836');
              const date = new Date(props.updated);
              const updatedDate = Number.isNaN(date.getTime()) ? 'Not available' :
                new Intl.DateTimeFormat('en-US', {
                  timeZone: 'America/New_York',
                  timeZoneName: 'short',
                  dateStyle: undefined,
                  month: 'short', day: 'numeric', year: 'numeric',
                  hour: 'numeric', minute: '2-digit'
                }).format(date);

              const periodHtml = periods.slice(0, 2).map(period => `
                <div style="margin-top: 3px; font-size: 14px;">
                  <strong>${escapeHtml(String(period.name || '').toUpperCase())}:</strong>
                  <span>${escapeHtml(period.detailedForecast || '')}</span>
                </div>
              `).join('');

              forecastHtml = `
                <header style="border-top: 1px solid #e5e7eb; padding-top: 4px; margin-top: 4px;">
                  <h2 style="margin: 0; font-size: 14px; font-weight: 700; line-height: 1.1;">
                    ${zoneId} — Charlotte Harbor and Pine Island Sound
                  </h2>
                </header>
                ${periodHtml || '<p>Forecast periods unavailable.</p>'}
                <div style="margin-top: 4px; font-size: 12px; color: #6b7280;">
                  Updated: ${updatedDate}
                </div>
              `;
            } catch (error) {
              console.error('Unable to display NOAA forecast:', error);
            }
          } else {
            console.error('Unable to load NOAA forecast:', forecastResult.reason);
          }

          if (!forecastHtml) {
            forecastHtml = '<p style="color:#b91c1c;">Marine forecast temporarily unavailable.</p>';
          }

          if (alertsResult.status === 'fulfilled') {
            try {
              const features = alertsResult.value.features || [];
              alertsHtml = features.map(feature => `
                <p style="margin: 2px 0 0; font-size: 14px; font-weight: 700; color: #b45309;">
                  ${escapeHtml(feature.properties?.headline || feature.properties?.event || 'Marine alert')}
                </p>
              `).join('');
            } catch (error) {
              console.error('Unable to display NOAA alerts:', error);
              alertsHtml = '<p>Marine alerts temporarily unavailable.</p>';
            }
          } else {
            console.error('Unable to load NOAA alerts:', alertsResult.reason);
            alertsHtml = '<p style="font-size:12px;">Marine alerts temporarily unavailable.</p>';
          }

          container.innerHTML = `
            <section style="box-sizing:border-box;width:100%;max-width:360px;padding:1px;
                            font-family:system-ui,-apple-system,sans-serif;font-size:14px;
                            line-height:1;text-align:left;overflow-wrap:break-word;">
              ${alertsHtml}
              ${forecastHtml}
            </section>
          `;
        }

        loadMarineForecast();

  // ===== SAILFLOW FORECAST LOCATION SELECTOR =====
(function () {
          const select = document.getElementById('frame1-select');
          const frame = document.getElementById('Frame1');
          let lastIndex = select.selectedIndex;

          select.addEventListener('change', function () {
            const selectedOption = this.options[this.selectedIndex];

            if (selectedOption.dataset.newtab === 'true') {
              window.open(selectedOption.value, '_blank', 'noopener,noreferrer');
              this.selectedIndex = lastIndex;
            } else {
              frame.src = selectedOption.value;
              lastIndex = this.selectedIndex;
            }
          });
        })();

  // ===== COPYRIGHT =====
const paragraph = `
        <p>
        Copyright &copy; ${new Date().getFullYear()} - Gratech Co<br>
        </p>`;
      document.getElementById('copyright').innerHTML = paragraph;

  // ===== REFRESH BUTTON =====
document.getElementById('refresh-button').addEventListener('click', function () {
    window.location.reload();
  });

  // ===== CURRENT WIND LOCATION SELECTOR =====
  document.getElementById('frame2-select')?.addEventListener('change', function () {
    document.getElementById('Frame2').src = this.value;
  });

  // ===== TIDE LOCATION SELECTOR =====
  document.getElementById('tide-select')?.addEventListener('change', function () {
    const location = this.value;
    document.getElementById('youriframe').src = 'https://freetides.com/widget/' + location;
    const link = document.getElementById('tidelink');
    link.href = 'https://freetides.com/' + location;
    link.textContent = 'More Details';
  });

  // ===== RADAR / SATELLITE BUTTONS =====
  document.querySelectorAll('button[data-image-src]').forEach(button => {
    button.addEventListener('click', () => swapImage(button.dataset.imageSrc));
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeWeatherPage, { once: true });
} else {
  initializeWeatherPage();
}
