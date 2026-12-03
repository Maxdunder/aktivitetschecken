// Map for the Alkohol finder page.
// aktivkarta.js is built for the activities page (feed, filter panel, activity markers),
// so this page gets its own, smaller map script.

const fallbackCenter = [17.3147, 62.3898];

const map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: fallbackCenter,
    zoom: 14,
    attributionControl: false
});

let userLocation = null;
let userMarker = null;

map.addControl(
    new maplibregl.AttributionControl({
        compact: true,
        customAttribution: '© OpenFreeMap · © OpenStreetMap contributors'
    }),
    'bottom-right'
);
map.addControl(new maplibregl.NavigationControl(), 'top-right');

map.on('error', (e) => console.error('Kartfel:', e.error));

function addUserMarker(longitude, latitude) {
    if (userMarker) {
        userMarker.setLngLat([longitude, latitude]);
        return;
    }

    const element = document.createElement('div');
    element.className = 'user-marker';

    const popup = new maplibregl.Popup({ offset: 18 })
        .setHTML('<strong>Din plats</strong>');

    userMarker = new maplibregl.Marker({ element })
        .setLngLat([longitude, latitude])
        .setPopup(popup)
        .addTo(map);
}

function updateUserLocation(position) {
    userLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
    };

    map.flyTo({
        center: [userLocation.longitude, userLocation.latitude],
        zoom: 14
    });

    addUserMarker(userLocation.longitude, userLocation.latitude);
}

function requestUserLocation() {
    if (!navigator.geolocation) {
        console.error('Geolocation stöds inte i denna webbläsare.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        updateUserLocation,
        (error) => {
            console.warn('Kunde inte hämta plats:', error.message);
            map.flyTo({ center: fallbackCenter, zoom: 12 });
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}

// Button on the map that centers it on the user.
class RecenterControl {
    onAdd(map) {
        this.map = map;

        this.container = document.createElement('div');
        this.container.className = 'maplibregl-ctrl maplibregl-ctrl-group';

        this.button = document.createElement('button');
        this.button.type = 'button';
        this.button.className = 'recenter-control-button';
        this.button.title = 'Center on my location';
        this.button.setAttribute('aria-label', 'Center on my location');
        this.button.innerHTML = '<img src="/images/location_icon.png" alt="">';

        this.button.addEventListener('click', () => {
            if (userLocation) {
                map.flyTo({
                    center: [userLocation.longitude, userLocation.latitude],
                    zoom: 14,
                    essential: true
                });
            } else {
                requestUserLocation();
            }
        });

        this.container.appendChild(this.button);
        return this.container;
    }

    onRemove() {
        this.container.remove();
        this.map = undefined;
    }
}

map.addControl(new RecenterControl(), 'top-right');

// Use this later to put a restaurant on the map: addRestaurantMarker("Bloco", 17.31, 62.39)
function addRestaurantMarker(name, longitude, latitude) {
    const popupContent = document.createElement('strong');
    popupContent.textContent = name;

    const popup = new maplibregl.Popup({ offset: 25 }).setDOMContent(popupContent);

    return new maplibregl.Marker()
        .setLngLat([longitude, latitude])
        .setPopup(popup)
        .addTo(map);
}

map.on('load', requestUserLocation);
