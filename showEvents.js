const getData = new Promise((resolve, reject) => {
    fetch("events.json")
        .then(response => response.json())
        .then(data => resolve(data))
        .catch(error => reject(error));
});

const bannerSortOrder = ["鑲黃旗滿洲", "鑲黃旗漢軍", "正黃旗漢軍", "正白旗滿洲", "正白旗漢軍", "正紅旗漢軍", "鑲白旗漢軍", "鑲紅旗漢軍", "正藍旗漢軍", "鑲藍旗漢軍", "unkown"];
const sourceSortOrder = ["八旗通志初集", "內閣藏本滿文老檔","清初內國史院檔滿文檔案譯篇（上）","清實錄 太宗文皇帝實錄"];
const cannonSortOrder = ["紅衣炮","火炮","炮","紅衣炮；大將軍炮","本固山紅衣炮","本旗紅衣炮","本甲喇紅衣炮","所管紅衣炮","該管紅衣炮","紅衣大將軍","鳥鎗","NA/unkown"]

// Get data
const data = await getData;
// Sort by Banner, Person, Year
data.sort((a, b) => a.year - b.year);
data.sort((a, b) => (a.Person > b.Person) ? 1 : ((b.Person > a.Person) ? -1 : 0));
data.sort((a, b) => bannerSortOrder.indexOf(a.Banner) - bannerSortOrder.indexOf(b.Banner));
data.sort((a, b) => sourceSortOrder.indexOf(a.Source) - sourceSortOrder.indexOf(b.Source));

var urlParams = new URLSearchParams(window.location.search);

// Filter by params
var res = data;
for (const param of urlParams) {
    res = res.filter(d => d[param[0]] == param[1]);
}

// Add to DOM
const container = document.getElementById("eventContainer");
// Only execute if length of res is less than 10
if (res.length < 10) {
    for (const d of res) {
        var action_eng = (d.Action_eng == 'NA/unknown') ? '' : d.Action_eng;
        var cannon_eng = (d.Cannon_eng == 'NA/unknown') ? '' : d.Cannon_eng;
        var action2nd = (d.Action2nd == 'NA/unknown') ? '' : d.Action2nd;
        var action1st = (d.Action1st == 'NA/unknown') ? '' : d.Action1st;
        var cannon = (d.Cannon == 'NA/unknown') ? '' : d.Cannon;
        var content = '<div class="myPopup">' 
                    + 'Name: '+'<strong>'  + d.Person + '</strong> ' + '  (MA: ' + d.Name_MA + ')' + '<br>'
                    + 'Location: ' + d.Loc1st_eng +' '+ d.Loc2nd_eng +' '+ d.Loc1st +' '+ d.Loc2nd +' '+ '('+d.year+')' +'<br>'
                    + 'Banner: ' + d.Banner_eng + "  " + d.Banner + "<br>" 
                    + 'Use of Cannon: ' + action_eng + " " + cannon_eng + " " + action2nd + action1st + cannon + "<br>"+ "<br>" 
                    + "<br>" 
                    + 'Regnal Year: '+' [ '+d.Era + d.YoE + ' ] '+'<br>'
                    + 'Rank: ' + (d.Rank1st && d.Rank2nd ? d.Rank1st + ' 加 ' + d.Rank2nd : d.Rank1st || d.Rank2nd) + ' <br> ' //Mic7: if both exists, add "加" in between
                    + 'Office Title: ' +d.Office1st +  "<br>" 
                    + 'Remarks: ' + d.Remarks + "<br>"
                    + "<br>"
                    + 'MA Text: ' +  d.Original_MA +"<br>"
                    + "<br>"
                    + 'Chinese Text: ' + d.Text
                    + "<br>"+ "<br>"
                    + 'Source:《' + d.Source + '》' + '' + 'P.' + d.Page + ' (MA: ' + d.Page_MA + ')'
                    + "<br>"
                    + '</div>';
        const eventDiv = document.createElement("div");
        eventDiv.classList.add("event");
        eventDiv.innerHTML = content;
        eventDiv.style.padding = "10px";
        container.appendChild(eventDiv);
        container.appendChild(document.createElement("br"));
        container.appendChild(document.createElement("br"));
    }
}
