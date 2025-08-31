// Set data to be the data from the json file
const getData = new Promise((resolve, reject) => {
    fetch("events.json")
        .then(response => response.json())
        .then(data => resolve(data))
        .catch(error => reject(error));
});

const bannerSortOrder = ["鑲黃旗滿洲", "鑲黃旗漢軍", "正黃旗漢軍", "正白旗滿洲", "正白旗漢軍", "正紅旗漢軍", "鑲白旗漢軍", "鑲紅旗漢軍", "正藍旗漢軍", "鑲藍旗漢軍", "unkown"];
const sourceSortOrder = ["八旗通志初集", "內閣藏本滿文老檔","清初內國史院檔滿文檔案譯篇（上）","清實錄 太宗文皇帝實錄"];
const cannonSortOrder = ["紅衣炮","火炮","炮","紅衣炮；大將軍炮","本固山紅衣炮","本旗紅衣炮","本甲喇紅衣炮","所管紅衣炮","該管紅衣炮","紅衣大將軍","鳥鎗","NA/unkown"]
const action2ndSortOrder = []
const combinedActionsSortOrder = []

// Icon paths
const iconPaths = {
    "鑲黃旗滿洲": "img/Bordered_Yellow_Banner.svg",
    "鑲黃旗漢軍": "img/Bordered_Yellow_Banner.svg",
    "正黃旗漢軍": "img/Plain_Yellow_Banner.svg",
    "正白旗滿洲": "img/Plain_White_Banner.svg",
    "正白旗漢軍": "img/Plain_White_Banner.svg",
    "正紅旗漢軍": "img/Plain_Red_Banner.svg",
    "鑲白旗漢軍": "img/Bordered_White_Banner.svg",
    "鑲紅旗漢軍": "img/Bordered_Red_Banner.svg",
    "正藍旗漢軍": "img/Plain_Blue_Banner.svg",
    "鑲藍旗漢軍": "img/Bordered_Blue_Banner.svg",
    "unkown" : "img/questionmark.svg",
}

// Get data
const data = await getData;

// Sort by Banner, Person, Year
data.sort((a, b) => a.year - b.year);
data.sort((a, b) => (a.Person > b.Person) ? 1 : ((b.Person > a.Person) ? -1 : 0));
data.sort((a, b) => bannerSortOrder.indexOf(a.Banner) - bannerSortOrder.indexOf(b.Banner));
data.sort((a, b) => sourceSortOrder.indexOf(a.Source) - sourceSortOrder.indexOf(b.Source));
data.sort((a, b) => cannonSortOrder.indexOf(a.Cannon) - cannonSortOrder.indexOf(b.Cannon));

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

// Combine and sort Action2nd and Action1st
data.forEach(item => {
    item.CombinedActions = (item.Action2nd || "") + (item.Action1st || "");
    // If combinedActions is an empty string, replace it with "NA/unknown"
    if (item.CombinedActions.trim() === "") {
        item.CombinedActions = "NA/unknown";
    }
});

// Now filter data to create validData
const validData = [...data].filter(record => record.lat != null);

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
    const cpBanner = chineseToCodePoints(item.Banner);
    const cpName = chineseToCodePoints(item.Person);
    const cpSource = chineseToCodePoints(item.Source);
    const cpCannon = chineseToCodePoints(item.Cannon);
    const cpAction2nd = chineseToCodePoints(item.Action2nd);
    const cpCombinedActions = chineseToCodePoints(item.CombinedActions);

    item.Id = `${cpBanner}:${cpName}`;
    item.SourceId = `${cpSource}`;
    item.CannonId = `${cpCannon}`;
    item.Action2ndId = `${cpAction2nd}`;
    item.CombinedActionsId = `${cpCombinedActions}`;

    //console.log(item.CombinedActions);
});

const cpBanner = item.Banner ? chineseToCodePoints(item.CombinedActions) : "";

// Add Person to Banners
const namesByBanner = {};
validData.forEach(function (d) {
    if (!namesByBanner[d.Banner]) {
        namesByBanner[d.Banner] = [];
    }
    if (!namesByBanner[d.Banner].includes(d.Person)) {
        namesByBanner[d.Banner].push(d.Person);
    }
});

// Setup person checkbox selectors
const personCheckboxContainer = document.getElementById("person-filter-checkboxes");

for (const banner in namesByBanner) {
    const bannerName = document.createElement("div");
    const cpBanner = chineseToCodePoints(banner)
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpBanner}:Group`;
    checkbox.name = banner;
    label.appendChild(checkbox);

    label.htmlFor = `${cpBanner}:Group`;
    label.style.fontWeight = "bolder";
    label.appendChild(document.createTextNode(banner));
    bannerName.id = `${cpBanner}`;
    bannerName.appendChild(label);

    const bannerPersonList = document.createElement("div");
    const names = namesByBanner[banner];
    for (let i = 0; i < names.length; i++) {
        const name = names[i];
        const cpName = chineseToCodePoints(name)

        const label = document.createElement("label");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.id = `${cpBanner}:${cpName}`;
        checkbox.name = `${name}`;
        label.appendChild(checkbox);

        label.htmlFor = `${cpBanner}:${cpName}`;
        label.style.whiteSpace = "nowrap";
        label.appendChild(document.createTextNode(name));

        bannerPersonList.appendChild(label);
        bannerPersonList.innerHTML += "&ensp;";
    }
    bannerName.style.padding = "5px";
    bannerName.appendChild(bannerPersonList);
    [...bannerName.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => checkbox.addEventListener("change", applyGroupCheckbox.bind(null, bannerName)));
    [...bannerName.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => checkbox.addEventListener("change", updateGroupCheckbox.bind(null, bannerName)));
    personCheckboxContainer.appendChild(bannerName);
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

// Setup Cannon checkbox selectors
const cannonCheckboxContainer = document.getElementById("cannon-filter-checkboxes");

// Create and append the parent checkbox
const cannonparentLabel = document.createElement("label");
const cannonparentCheckbox = document.createElement("input");
cannonparentCheckbox.type = "checkbox";
cannonparentCheckbox.id = "AllCannons:Group";
cannonparentCheckbox.name = "AllCannons";
cannonparentLabel.appendChild(cannonparentCheckbox);
cannonparentLabel.htmlFor = "AllCannons:Group";
cannonparentLabel.style.fontWeight = "bolder";
cannonparentLabel.appendChild(document.createTextNode("AllCannons"));
cannonCheckboxContainer.appendChild(cannonparentLabel);
cannonCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const cannonchildDiv = document.createElement("div");
cannonchildDiv.style.display = 'flex';
cannonchildDiv.style.flexWrap = 'nowrap';

const cannons = [...new Set(validData.map(record => record.Cannon))].sort((a, b) => cannonSortOrder.indexOf(a) - cannonSortOrder.indexOf(b));
cannons.forEach(cannon => {
    const cannonName = document.createElement("div");
    const cpCannon = chineseToCodePoints(cannon);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpCannon}`;
    checkbox.name = cannon;
    label.appendChild(checkbox);

    label.htmlFor = `${cpCannon}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(cannon));
    cannonName.id = `${cpCannon}`;
    cannonName.appendChild(label);
    cannonchildDiv.appendChild(cannonName); // Append the child checkboxes to the new div
    cannonchildDiv.innerHTML += " ";
});

cannonCheckboxContainer.appendChild(cannonchildDiv); // Append the new div to the cannonCheckboxContainer

[...cannonCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, cannonCheckboxContainer));
    checkbox.checked = true;
});
[...cannonCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, cannonCheckboxContainer));
    checkbox.checked = true;
});

const cannonCheckboxes = [...cannonCheckboxContainer.querySelectorAll("input[type=checkbox]")];

// Setup Action2nd checkbox selectors
const action2ndCheckboxContainer = document.getElementById("action2nd-filter-checkboxes");

// Create and append the parent checkbox
const action2ndparentLabel = document.createElement("label");
const action2ndparentCheckbox = document.createElement("input");
action2ndparentCheckbox.type = "checkbox";
action2ndparentCheckbox.id = "AllAction2nds:Group";
action2ndparentCheckbox.name = "AllAction2nds";
action2ndparentLabel.appendChild(action2ndparentCheckbox);
action2ndparentLabel.htmlFor = "AllAction2nds:Group";
action2ndparentLabel.style.fontWeight = "bolder";
action2ndparentLabel.appendChild(document.createTextNode("AllAction2nds"));
action2ndCheckboxContainer.appendChild(action2ndparentLabel);
action2ndCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const action2ndchildDiv = document.createElement("div");
action2ndchildDiv.style.display = 'flex';
action2ndchildDiv.style.flexWrap = 'nowrap';

const action2nds = [...new Set(validData.map(record => record.Action2nd))].sort((a, b) => action2ndSortOrder.indexOf(a) - action2ndSortOrder.indexOf(b));
action2nds.forEach(action2nd => {
    const action2ndName = document.createElement("div");
    const cpAction2nd = chineseToCodePoints(action2nd);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpAction2nd}`;
    checkbox.name = action2nd;
    label.appendChild(checkbox);

    label.htmlFor = `${cpAction2nd}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(action2nd));
    action2ndName.id = `${cpAction2nd}`;
    action2ndName.appendChild(label);
    action2ndchildDiv.appendChild(action2ndName); // Append the child checkboxes to the new div
    action2ndchildDiv.innerHTML += " ";
});

action2ndCheckboxContainer.appendChild(action2ndchildDiv); // Append the new div to the action2ndCheckboxContainer

[...action2ndCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, action2ndCheckboxContainer));
    checkbox.checked = true;
});
[...action2ndCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, action2ndCheckboxContainer));
    checkbox.checked = true;
});

const action2ndCheckboxes = [...action2ndCheckboxContainer.querySelectorAll("input[type=checkbox]")];



// Setup Action checkbox selectors
const actionCheckboxContainer = document.getElementById("action-filter-checkboxes");

// Create and append the parent checkbox
const actionparentLabel = document.createElement("label");
const actionparentCheckbox = document.createElement("input");
actionparentCheckbox.type = "checkbox";
actionparentCheckbox.id = "AllActions:Group";
actionparentCheckbox.name = "AllActions";
actionparentLabel.appendChild(actionparentCheckbox);
actionparentLabel.htmlFor = "AllActionss:Group";
actionparentLabel.style.fontWeight = "bolder";
actionparentLabel.appendChild(document.createTextNode("AllActions"));
actionCheckboxContainer.appendChild(actionparentLabel);
actionCheckboxContainer.innerHTML += " ";

// Create a new div for the child checkboxes
const actionchildDiv = document.createElement("div");
actionchildDiv.style.display = 'flex';
actionchildDiv.style.flexWrap = 'nowrap';

const actions = [...new Set(validData.map(record => record.Action))].sort((a, b) => combinedActionsSortOrder.indexOf(a) - combinedActionsSortOrder.indexOf(b));
actions.forEach(action => {
    const actionName = document.createElement("div");
    const cpCombinedActions = chineseToCodePoints(action);
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `${cpCombinedActions}`;
    checkbox.name = action;
    label.appendChild(checkbox);

    label.htmlFor = `${cpCombinedActions}`;
    label.style.whiteSpace = "nowrap";
    label.appendChild(document.createTextNode(action));
    actionName.id = `${cpCombinedActions}`;
    actionName.appendChild(label);
    actionchildDiv.appendChild(actionName); // Append the child checkboxes to the new div
    actionchildDiv.innerHTML += " ";
});

actionCheckboxContainer.appendChild(actionchildDiv); // Append the new div to the actionCheckboxContainer

[...actionCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", applyGroupCheckbox.bind(null, actionCheckboxContainer));
    checkbox.checked = true;
});
[...actionCheckboxContainer.querySelectorAll("input[type=checkbox]")].filter(checkbox => !checkbox.id.endsWith(":Group")).forEach(checkbox => {
    checkbox.addEventListener("change", updateGroupCheckbox.bind(null, actionCheckboxContainer));
    checkbox.checked = true;
});

const actionCheckboxes = [...actionCheckboxContainer.querySelectorAll("input[type=checkbox]")];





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
for (const banner in iconPaths) {
    icons[banner] = L.icon({
        iconUrl: iconPaths[banner],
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
    var checkedCannon = [...cannonCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var checkedAction2nd = [...action2ndCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var checkedAction = [...actionCheckboxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.name);
    var selectedYears = slider.noUiSlider.get().map(parseFloat);
    var selectedEvents = validData.filter(record => (checkedPersons.length == 0 || checkedPersons.includes(record.Id)) && (checkedSources.includes(record.Source))&& (checkedCannon.includes(record.Cannon)) && (checkedAction2nd.includes(record.Action2nd)) && (checkedAction.includes(record.Action)) && (record.year >= selectedYears[0] && record.year <= selectedYears[1]));
    markerGroup.clearLayers();
    selectedEvents.forEach(function (d) {
        var marker = L.marker([d.lat, d.lon], { alt: d.Person, title: d.Person, icon: icons[d.Banner] });
        var popupContent = '<div class="myPopup">' 
        + 'Name: '+'<strong>'  + d.Person + '</strong> ' + '  (MA: ' + d.Name_MA + ')' + '<br>'
        + 'Location: ' + d.Loc1st +' '+ d.Loc2nd +' '+ '('+d.year+')' +'<br>'
        + 'Banner: ' + d.Banner_eng + "  " + d.Banner + "<br>" 
        + 'Use of Cannon: ' + d.Action2nd + d.Action1st + d.Cannon + "<br>" 
        + "<br>" 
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
