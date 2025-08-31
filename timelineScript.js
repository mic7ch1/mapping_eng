import data from "./events.json" assert { type: "json" };

const grpBannerData = data.reduce((acc, cur) => {
    var groupIndex = acc.findIndex(obj => obj.group === cur.Banner);
    const { Banner, Person, Loc1st, year, ...rest } = cur;
    const record = { val: Loc1st, timeRange: [new Date(cur.year, 0, 1), new Date(cur.year, 11, 31)], ...rest };
    if (groupIndex === -1) {
        acc.push({ group: cur.Banner, data: [{label: cur.Person, data: []}] });
        groupIndex = acc.findIndex(obj => obj.group === cur.Banner);
    }
    
    const labelIndex = acc[groupIndex].data.findIndex(obj => obj.label === cur.Person);
    if (groupIndex === -1) {
        acc[groupIndex].data[labelIndex].push(record);
    } else {
        acc[groupIndex].data.push({label: cur.Person, data: [record]});
    }

    return acc;
}, []);

const myChart = TimelinesChart();
myChart.data(grpBannerData).timeFormat('%Y-%m-%d').zQualitative(true)(document.getElementById('timeline'));

