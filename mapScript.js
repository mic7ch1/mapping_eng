// Set data to be the data from the json file
const getData = new Promise((resolve, reject) => {
    fetch("events.json")
        .then(response => response.json())
        .then(data => resolve(data))
        .catch(error => reject(error));
});

const banner_engSortOrder = [
    
"Bordered Yellow Banner",
"Plain Yellow Banner",
"Plain White Banner",
"Bordered White Banner",
"Plain Red Banner",
"Bordered Red Banner",
"Plain Blue Banner",
"Bordered Blue Banner",
"unkown"];

const sourceSortOrder = ["八旗通志初集", "內閣藏本滿文老檔","清初內國史院檔滿文檔案譯篇（上）","清實錄 太宗文皇帝實錄"];

const cannon_engSortOrder = [
"Banner Red-shirt Cannon",
"Regiment Red-shirt Cannon",
"Red-shirt Cannon",
"Red-shirt Generalissimo Cannon",
"Cannon",
"Musket",
"NA/unknown"]

const action_engSortOrder = ["Supervise",
"Command",
"Supervise",
"Command",
"Lead", 
"Fire",
"NA/unknown"]

// Icon paths
const iconPaths = {
    
    "Bordered Yellow Banner": "img/Bordered_Yellow_Banner.svg",
    "Plain Yellow Banner": "img/Plain_Yellow_Banner.svg",
    "Plain White Banner": "img/Plain_White_Banner.svg",
    "Plain Red Banner": "img/Plain_Red_Banner.svg",
    "Bordered White Banner": "img/Bordered_White_Banner.svg",
    "Bordered Red Banner": "img/Bordered_Red_Banner.svg",
    "Plain Blue Banner": "img/Plain_Blue_Banner.svg",
    "Bordered Blue Banner": "img/Bordered_Blue_Banner.svg",
    "unkown" : "img/questionmark.svg",
}

// Get data
const data = await getData;
// Sort by Banner, Person, Year
data.sort((a, b) => a.year - b.year);
data.sort((a, b) => (a.Person > b.Person) ? 1 : ((b.Person > a.Person) ? -1 : 0));
data.sort((a, b) => banner_engSortOrder.indexOf(a.Banner_eng) - banner_engSortOrder.indexOf(b.Banner_eng));
data.sort((a, b) => sourceSortOrder.indexOf(a.Source) - sourceSortOrder.indexOf(b.Source));
data.sort((a, b) => cannon_engSortOrder.indexOf(a.Cannon_eng) - cannon_engSortOrder.indexOf(b.Cannon_eng));
data.sort((a, b) => action_engSortOrder.indexOf(a.Action_eng) - action_engSortOrder.indexOf(b.Action_eng));

// Setup the slider
var slider = document.getElementById('year-slider');
noUiSlider.create(slider, {
    range: {
        'min': 1630,
        'max': 1661
    },
    start: [1630, 1661],
    connect: true,
    //Note: when changing the range, also change the density in the pips section to match steps size
    step: 1,
    tooltips: {
        to: function (value) {
            return value.toFixed(0);
        }
    },
    pips: {
        mode: 'range',
        density: 1 / (1661 - 1630) * 100,
        format: {
            to: function (value) {
                return value.toFixed(0);
            }
        }
    }
});
slider.noUiSlider.on('update', requireUpdate, true);

// Filter data
const validData = [...data].filter(record => record.lat != null)

// Function to convert a Chinese string to hyphenated Unicode code points
function chineseToCodePoints(str) {
    return str.split('').map(c => c.codePointAt(0).toString(16)).join('-');
}

// Function to convert hyphenated Unicode code points to a Chinese string
function codePointsToChinese(codePoints) {
    return String.fromCodePoint(...codePoints.split('-').map(h => parseInt(h, 16)));
}

// Function to activate/deactivate update button
function requireUpdate(isPendingUpdate) {
    if (isPendingUpdate) {
        document.getElementById("filter-button").disabled = false;
        document.getElementById("updateReminder").style.display = "inline";
    } else {
        document.getElementById("filter-button").disabled = true;
        document.getElementById("updateReminder").style.display = "none";
    }
}

// Funtion to check if all children are checked or all unchecked
function isAllChildrenChecked(parent) {
    const children = [...parent.querySelectorAll("input[type=checkbox]")].slice(1); // Skipping the first child as it is the group checkbox
    const checkedChildren = children.filter(child => child.checked);
    const uncheckedChildren = children.filter(child => !child.checked);
    return [checkedChildren.length == children.length, uncheckedChildren.length == children.length];
}

// Function to update banner's group checkbox
function updateGroupCheckbox(parent) {
    //console.log("updateGroupCheckbox called")
    const [allChecked, allUnchecked] = isAllChildrenChecked(parent);
    const groupCheckbox = parent.querySelector("input[type=checkbox]");
    console.log(groupCheckbox)
    groupCheckbox.checked = allChecked;
    groupCheckbox.indeterminate = !allChecked && !allUnchecked;
    requireUpdate(true);
}

// Function to apply the group checkbox value to all children
function applyGroupCheckbox(parent) {
    //console.log("applyGroupCheckbox called")
    const groupCheckbox = parent.querySelector("input[type=checkbox]");
    const children = [...parent.querySelectorAll("input[type=checkbox]")];
    children.forEach(child => child.checked = groupCheckbox.checked);
    requireUpdate(true);
}

// Add id attribute to data
validData.forEach(item => {
    
    const cpBanner_eng = chineseToCodePoints(item.Banner_eng);
    const cpName = chineseToCodePoints(item.Person);
    const cpSource = chineseToCodePoints(item.Source);
    
    item.Id = `${cpBanner_eng}:${cpName}`;
    item.SourceId = `${cpSource}`;

    
});

// Add Person to Banners
const namesByBanner_eng = {};
validData.forEach(function (d) {
    if (!namesByBanner_eng[d.Banner_eng]) {
        namesByBanner_eng[d.Banner_eng] = [];
    }
    if (!namesByBanner_eng[d.Banner_eng].includes(d.Person)) {
        namesByBanner_eng[d.Banner_eng].push(d.Person);
    }
});

// Setup person checkbox selectors
const personCheckboxContainer = document.getElementById("person-filter-checkboxes");

for (const banner_eng in namesByBanner_eng) {
    const bannerName_eng = document.createElement("div");
    const cpBanner_eng = chineseToCodePoints(banner_eng)
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpBanner_eng}:Group`;
    checkbox.name = banner_eng;
    label.appendChild(checkbox);

    label.htmlFor = `${cpBanner_eng}:Group`;
    label.style.fontWeight = "bolder";
    label.appendChild(document.createTextNode(banner_eng));
    bannerName_eng.id = `${cpBanner_eng}`;
    bannerName_eng.appendChild(label);

    const bannerPersonList = document.createElement("div");
    const names = namesByBanner_eng[banner_eng];
    for (let i = 0; i < names.length; i++) {
        const name = names[i];
        const cpName = chineseToCodePoints(name)

        const label = document.createElement("label");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.id = `${cpBanner_eng}:${cpName}`;
        checkbox.name = `${name}`;
        label.appendChild(checkbox);

        label.htmlFor = `${cpBanner_eng}:${cpName}`;
        label.style.whiteSpace = "nowrap";
        label.appendChild(document.createTextNode(name));

        bannerPersonList.appendChild(label);
        bannerPersonList.innerHTML += "&ensp;";
    }
    bannerName_eng.style.padding = "5px";
    bannerName_eng.appendChild(bannerPersonList);
    [...bannerName_eng.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => checkbox.addEventListener("change", applyGroupCheckbox.bind(null, bannerName_eng)));
    [...bannerName_eng.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => checkbox.addEventListener("change", updateGroupCheckbox.bind(null, bannerName_eng)));
    personCheckboxContainer.appendChild(bannerName_eng);
}

// Get the checkboxes that are not group checkboxes
const personOrGroupCheckboxes = [...personCheckboxContainer.querySelectorAll("input[type=checkbox]")];
const personCheckboxes = [...personOrGroupCheckboxes].filter(checkbox => !checkbox.id.endsWith(":Group"));


// Setup source checkbox selectors
const sourceCheckboxContainer = document.getElementById("source-filter-checkboxes");

// Create and append the parent checkbox
const parentLabel = document.createElement("label");
const parentCheckbox = document.createElement("input");
parentCheckbox.type = "checkbox";
parentCheckbox.id = "AllSources:Group";
parentCheckbox.name = "AllSources";
parentLabel.appendChild(parentCheckbox);
parentLabel.htmlFor = "AllSources:Group";
parentLabel.style.fontWeight = "bolder";
parentLabel.appendChild(document.createTextNode("AllSources"));
sourceCheckboxContainer.appendChild(parentLabel);
sourceCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const childDiv = document.createElement("div");
childDiv.style.display = 'flex';
childDiv.style.flexWrap = 'nowrap';

const sources = [...new Set(validData.map(record => record.Source))].sort((a, b) => sourceSortOrder.indexOf(a) - sourceSortOrder.indexOf(b));
sources.forEach(source => {
    const sourceName = document.createElement("div");
    const cpSource = chineseToCodePoints(source);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpSource}`;
    checkbox.name = source;
    label.appendChild(checkbox);

    label.htmlFor = `${cpSource}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(source));
    sourceName.id = `${cpSource}`;
    sourceName.appendChild(label);
    childDiv.appendChild(sourceName); // Append the child checkboxes to the new div
    childDiv.innerHTML += " ";
});

sourceCheckboxContainer.appendChild(childDiv); // Append the new div to the sourceCheckboxContainer

[...sourceCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, sourceCheckboxContainer));
    checkbox.checked = true;
});
[...sourceCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, sourceCheckboxContainer));
    checkbox.checked = true;
});

const sourceCheckboxes = [...sourceCheckboxContainer.querySelectorAll("input[type=checkbox]")];

// Setup Cannon_eng checkbox selectors
const cannon_engCheckboxContainer = document.getElementById("cannon_eng-filter-checkboxes");

// Create and append the parent checkbox
const cannon_engparentLabel = document.createElement("label");
const cannon_engparentCheckbox = document.createElement("input");
cannon_engparentCheckbox.type = "checkbox";
cannon_engparentCheckbox.id = "AllCannons_eng:Group";
cannon_engparentCheckbox.name = "AllCannons_eng";
cannon_engparentLabel.appendChild(cannon_engparentCheckbox);
cannon_engparentLabel.htmlFor = "AllCannon_eng:Group";
cannon_engparentLabel.style.fontWeight = "bolder";
cannon_engparentLabel.appendChild(document.createTextNode("All Cannons"));
cannon_engCheckboxContainer.appendChild(cannon_engparentLabel);
cannon_engCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const cannon_engchildDiv = document.createElement("div");
cannon_engchildDiv.style.display = 'flex';
cannon_engchildDiv.style.flexWrap = 'nowrap';

const cannons_eng = [...new Set(validData.map(record => record.Cannon_eng))].sort((a, b) => cannon_engSortOrder.indexOf(a) - cannon_engSortOrder.indexOf(b));
cannons_eng.forEach(cannon_eng => {
    const cannon_engName = document.createElement("div");
    const cpCannon_eng = chineseToCodePoints(cannon_eng);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpCannon_eng}`;
    checkbox.name = cannon_eng;
    label.appendChild(checkbox);

    label.htmlFor = `${cpCannon_eng}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(cannon_eng));
    cannon_engName.id = `${cpCannon_eng}`;
    cannon_engName.appendChild(label);
    cannon_engchildDiv.appendChild(cannon_engName); // Append the child checkboxes to the new div
    cannon_engchildDiv.innerHTML += " ";
});

cannon_engCheckboxContainer.appendChild(cannon_engchildDiv); // Append the new div to the cannon_engCheckboxContainer

[...cannon_engCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, cannon_engCheckboxContainer));
    checkbox.checked = true;
});
[...cannon_engCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, cannon_engCheckboxContainer));
    checkbox.checked = true;
});

const cannon_engCheckboxes = [...cannon_engCheckboxContainer.querySelectorAll("input[type=checkbox]")];

// Setup Action_eng checkbox selectors
const action_engCheckboxContainer = document.getElementById("action_eng-filter-checkboxes");

// Create and append the parent checkbox
const action_engparentLabel = document.createElement("label");
const action_engparentCheckbox = document.createElement("input");
action_engparentCheckbox.type = "checkbox";
action_engparentCheckbox.id = "AllActions_eng:Group";
action_engparentCheckbox.name = "AllActions_eng";
action_engparentLabel.appendChild(action_engparentCheckbox);
action_engparentLabel.htmlFor = "AllActions_eng:Group";
action_engparentLabel.style.fontWeight = "bolder";
action_engparentLabel.appendChild(document.createTextNode("All Actions"));
action_engCheckboxContainer.appendChild(action_engparentLabel);
action_engCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const action_engchildDiv = document.createElement("div");
action_engchildDiv.style.display = 'flex';
action_engchildDiv.style.flexWrap = 'nowrap';

const actions_eng = [...new Set(validData.map(record => record.Action_eng))].sort((a, b) => action_engSortOrder.indexOf(a) - action_engSortOrder.indexOf(b));
actions_eng.forEach(action_eng => {
    const action_engName = document.createElement("div");
    const cpAction_eng = chineseToCodePoints(action_eng);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpAction_eng}`;
    checkbox.name = action_eng;
    label.appendChild(checkbox);

    label.htmlFor = `${cpAction_eng}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(action_eng));
    action_engName.id = `${cpAction_eng}`;
    action_engName.appendChild(label);
    action_engchildDiv.appendChild(action_engName); // Append the child checkboxes to the new div
    action_engchildDiv.innerHTML += " ";
});

action_engCheckboxContainer.appendChild(action_engchildDiv); // Append the new div to the action_engCheckboxContainer

[...action_engCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, action_engCheckboxContainer));
    checkbox.checked = true;
});
[...action_engCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, action_engCheckboxContainer));
    checkbox.checked = true;
});

const action_engCheckboxes = [...action_engCheckboxContainer.querySelectorAll("input[type=checkbox]")];

// Map setup
var map = L.map('map')  //Removed init map range as we set defaultState later: .setView([51.505, -0.09], 13);

// Add the basemap
var osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>',
    maxZoom: 12
}).addTo(map);

// Set scale
L.control.scale().addTo(map);

// Create marker icons
const icons = {};
for (const banner_eng in iconPaths) {
    icons[banner_eng] = L.icon({
        iconUrl: iconPaths[banner_eng],
        iconSize: [32, 32],
        iconAnchor: [16, 0],
        popupAnchor: [0, -32],
        tooltipAnchor: [16, 0]
    });
}

// Define defaultState
let defaultState = {
    center: [35, 120], // replace with your desired default center coordinates
    zoom: 5.2 // replace with your desired default zoom level
};

// Add the markers to the map
var markerGroup = L.markerClusterGroup({ showCoverageOnHover: false, spiderfyDistanceMultiplier: 2.0 });
markerGroup.addTo(map);

// Ensure updateMarkers() initializes defaultState before it's used
updateMarkers();


// Update the markers when the filters are changed
document.getElementById('filter-button').addEventListener('click', () => {
    updateMarkers();
    document.getElementById("map").scrollIntoView({ behavior: "smooth" });
});

// Update the markers when the slider is moved
// Commented out for consistency with the other filters
//slider.noUiSlider.on('change', updateMarkers);

// Update the markers based on the selected filters
function updateMarkers() {
    requireUpdate(false);
    var checkedPersons = [...personCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.id);
    var checkedSources = [...sourceCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var checkedCannon_eng = [...cannon_engCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var checkedAction_eng = [...action_engCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var selectedYears = slider.noUiSlider.get().map(parseFloat);
    var selectedEvents = validData.filter(record => (checkedPersons.length == 0 || checkedPersons.includes(record.Id)) && (checkedSources.includes(record.Source)) && (checkedCannon_eng.includes(record.Cannon_eng)) && (checkedAction_eng.includes(record.Action_eng))&& (record.year >= selectedYears[0] && record.year <= selectedYears[1]));
    markerGroup.clearLayers();
    selectedEvents.forEach(function (d) {
        var marker = L.marker([d.lat, d.lon], { alt: d.Person, title: d.Person, icon: icons[d.Banner_eng] });
        var action_eng = (d.Action_eng == 'NA/unknown') ? '' : d.Action_eng;
        var cannon_eng = (d.Cannon_eng == 'NA/unknown') ? '' : d.Cannon_eng;
        var action2nd = (d.Action2nd == 'NA/unknown') ? '' : d.Action2nd;
        var action1st = (d.Action1st == 'NA/unknown') ? '' : d.Action1st;
        var cannon = (d.Cannon == 'NA/unknown') ? '' : d.Cannon;
        var popupContent = '<div class="myPopup">' 
        + 'Name: '+'<strong>'  + d.Person + '</strong> ' + '  (MA: ' + d.Name_MA + ')' + '<br>'
        + 'Location: ' + d.Loc1st_eng +' '+ d.Loc2nd_eng +' '+ d.Loc1st +' '+ d.Loc2nd +' '+ '('+d.year+')' +'<br>'
        + 'Banner: ' + d.Banner_eng + "  " + d.Banner + "<br>" 
        + 'Use of Cannon: ' + action_eng + " " + cannon_eng + " " + action2nd + action1st + cannon + "<br>"+ "<br>" 
        + 'Regnal Year: '+' [ '+d.Era + d.YoE + ' ] '+'<br>'
        + 'Rank: ' + (d.Rank1st && d.Rank2nd ? d.Rank1st + ' 加 ' + d.Rank2nd : d.Rank1st || d.Rank2nd) + ' <br> ' //Mic7: if both exists, add "加" in between
        + 'Office Title: ' +d.Office1st +  "<br>" 
        + 'Remarks: ' + d.Remarks + "<br>"
        + "<br>"
        + 'MA Text: ' +  d.Original_MA +"<br>"
        + "<br>"
        + 'Source:《' + d.Source + '》' + '' + 'P.' + d.Page + ' (MA: ' + d.Page_MA + ')'
        + "<br>"
        + '<a href="showEvents.html?Person='+encodeURIComponent(d.Person)+'&YearLoc='+encodeURIComponent(d.YearLoc)+'" target="_blank">details</a>'
        + '</div>';
        
        marker.bindPopup(popupContent);
        marker.bindTooltip(d.Person, { permanent: true, direction: "center", className: "marker-label", offset: [-15, -15] });
        markerGroup.addLayer(marker);
        // Add the markers to the map
        marker.on('mouseover', function (e) {
            this.openPopup();
        });
    });
    Boolean(markerGroup.getLayers().length) ? map.fitBounds(markerGroup.getBounds()) : map.setView(defaultState.center, defaultState.zoom);
}

// Scroll to top button, appear when scrolled down
window.addEventListener("scroll", () => {
    const scrollTopButton = document.getElementById("scrollTopButton");
    if (window.scrollY > 0) {
        scrollTopButton.style.display = "block";
    } else {
        scrollTopButton.style.display = "none";
    }
});

document.getElementById("scrollTopButton").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
