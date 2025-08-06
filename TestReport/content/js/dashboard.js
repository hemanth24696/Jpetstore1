/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7896964691307041, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "04_05_Click_ProductID"], "isController": true}, {"data": [0.9969325153374233, 500, 1500, "02_02_ClickCategory"], "isController": true}, {"data": [1.0, 500, 1500, "04_03_Enter_UserName_password"], "isController": true}, {"data": [1.0, 500, 1500, "04_10_SignOut"], "isController": true}, {"data": [1.0, 500, 1500, "04_09_Confirm"], "isController": true}, {"data": [1.0, 500, 1500, "04_07_ProceedToCheckOut"], "isController": true}, {"data": [1.0, 500, 1500, "03_02_ClickSignIn"], "isController": true}, {"data": [0.5074626865671642, 500, 1500, "03_01_OpenURL"], "isController": true}, {"data": [1.0, 500, 1500, "03_03_Enter Username_Password-1"], "isController": false}, {"data": [1.0, 500, 1500, "04_03_Enter_UserName_password-1"], "isController": false}, {"data": [1.0, 500, 1500, "04_06_Click_AddToCart"], "isController": true}, {"data": [1.0, 500, 1500, "04_08_PaymentDetails"], "isController": true}, {"data": [0.9983660130718954, 500, 1500, "02_04_Click_ItemID"], "isController": true}, {"data": [0.9433962264150944, 500, 1500, "03_07_ClickSignOut"], "isController": true}, {"data": [0.5, 500, 1500, "04_01_OpenUrl"], "isController": true}, {"data": [1.0, 500, 1500, "03_04_ClickCategoryID"], "isController": true}, {"data": [0.4990909090909091, 500, 1500, "01_openURL"], "isController": true}, {"data": [1.0, 500, 1500, "03_07_ClickSignOut-0"], "isController": false}, {"data": [1.0, 500, 1500, "03_07_ClickSignOut-1"], "isController": false}, {"data": [1.0, 500, 1500, "04_10_SignOut-0"], "isController": false}, {"data": [1.0, 500, 1500, "04_03_Enter_UserName_password-0"], "isController": false}, {"data": [1.0, 500, 1500, "03_03_Enter Username_Password-0"], "isController": false}, {"data": [1.0, 500, 1500, "03_06_ClickAddToCart"], "isController": true}, {"data": [1.0, 500, 1500, "04_10_SignOut-1"], "isController": false}, {"data": [1.0, 500, 1500, "03_05_ClickProductID"], "isController": true}, {"data": [0.5, 500, 1500, "02_01_OpenURL"], "isController": true}, {"data": [1.0, 500, 1500, "04_04_Click_CategoryID"], "isController": true}, {"data": [1.0, 500, 1500, "04_02_ClickSignIn"], "isController": true}, {"data": [0.9984491315136477, 500, 1500, "02_Search"], "isController": true}, {"data": [1.0, 500, 1500, "03_03_Enter Username_Password"], "isController": true}, {"data": [0.9952456418383518, 500, 1500, "02_03_Click_productID"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4967, 0, 0.0, 432.0601973021939, 0, 2322, 218.0, 754.0, 784.0, 1008.3199999999997, 49.736647107123545, 203.35326485928644, 34.546820082660766], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04_05_Click_ProductID", 6, 0, 0.0, 191.66666666666666, 189, 197, 189.0, 197.0, 197.0, 197.0, 0.13334222281485433, 0.5157461886347979, 0.08620366357757184], "isController": true}, {"data": ["02_02_ClickCategory", 652, 0, 0.0, 210.389570552147, 0, 948, 195.0, 246.0, 309.35, 463.16000000000076, 6.671441727207613, 24.642669855724957, 4.060353620945462], "isController": true}, {"data": ["04_03_Enter_UserName_password", 8, 0, 0.0, 373.5, 365, 380, 374.5, 380.0, 380.0, 380.0, 0.119792758527747, 0.6284440418076728, 0.19431227726033962], "isController": true}, {"data": ["04_10_SignOut", 6, 0, 0.0, 383.6666666666667, 370, 398, 383.0, 398.0, 398.0, 398.0, 0.13212075837315307, 0.680989612005373, 0.16192534351397178], "isController": true}, {"data": ["04_09_Confirm", 6, 0, 0.0, 201.66666666666669, 191, 215, 199.0, 215.0, 215.0, 215.0, 0.1328462304882099, 0.6979616406509466, 0.08056397376286949], "isController": true}, {"data": ["04_07_ProceedToCheckOut", 6, 0, 0.0, 197.0, 194, 199, 198.0, 199.0, 199.0, 199.0, 0.13289625232568442, 0.7208064310711437, 0.08357928368919997], "isController": true}, {"data": ["03_02_ClickSignIn", 63, 0, 0.0, 207.74603174603175, 0, 387, 201.0, 273.80000000000007, 332.0, 387.0, 0.6999766674444184, 2.666404175416375, 0.42706909769674345], "isController": true}, {"data": ["03_01_OpenURL", 67, 0, 0.0, 741.1641791044779, 0, 931, 738.0, 812.6, 887.0, 931.0, 0.7218427460190912, 3.569590657253981, 0.39244307408045853], "isController": true}, {"data": ["03_03_Enter Username_Password-1", 29, 0, 0.0, 185.06896551724137, 177, 206, 183.0, 191.0, 201.0, 206.0, 0.3671862140569012, 1.8438198366021348, 0.2667837336507173], "isController": false}, {"data": ["04_03_Enter_UserName_password-1", 4, 0, 0.0, 185.25, 179, 197, 182.5, 197.0, 197.0, 197.0, 0.06198090987975704, 0.31123617050948305, 0.04236976261311516], "isController": false}, {"data": ["04_06_Click_AddToCart", 6, 0, 0.0, 238.66666666666666, 189, 327, 200.0, 327.0, 327.0, 327.0, 0.13299935716977368, 0.6250796610733048, 0.08628506472635382], "isController": true}, {"data": ["04_08_PaymentDetails", 6, 0, 0.0, 191.66666666666666, 186, 197, 192.0, 197.0, 197.0, 197.0, 0.13298167069305614, 0.6075080620137858, 0.16414924976174117], "isController": true}, {"data": ["02_04_Click_ItemID", 612, 0, 0.0, 205.1274509803921, 0, 541, 196.0, 231.0, 291.10000000000014, 384.35, 6.682389937106919, 24.6053784981547, 4.2375715190426275], "isController": true}, {"data": ["03_07_ClickSignOut", 53, 0, 0.0, 397.3207547169811, 0, 604, 379.0, 540.0, 561.2999999999998, 604.0, 0.7434527065886744, 3.759674529029724, 0.906795315546578], "isController": true}, {"data": ["04_01_OpenUrl", 8, 0, 0.0, 728.7500000000001, 708, 743, 732.0, 743.0, 743.0, 743.0, 0.12294263189439227, 0.6178047344439151, 0.06780454234605278], "isController": true}, {"data": ["03_04_ClickCategoryID", 57, 0, 0.0, 195.71929824561406, 0, 230, 197.0, 223.0, 227.29999999999998, 230.0, 0.7233777935708212, 2.7120718428366564, 0.43800743524499663], "isController": true}, {"data": ["01_openURL", 3300, 0, 0.0, 754.4351515151535, 698, 2042, 735.0, 793.0, 895.0, 1106.0, 33.00165008250412, 161.52817406495325, 18.564736830591528], "isController": true}, {"data": ["03_07_ClickSignOut-0", 26, 0, 0.0, 202.5, 175, 409, 183.0, 330.9, 382.39999999999986, 409.0, 0.37659327925840097, 0.08458638108342989, 0.23573856641077634], "isController": false}, {"data": ["03_07_ClickSignOut-1", 26, 0, 0.0, 202.26923076923072, 186, 308, 195.0, 230.70000000000002, 288.0499999999999, 308.0, 0.376571461676612, 1.8563796274839233, 0.232415199003534], "isController": false}, {"data": ["04_10_SignOut-0", 3, 0, 0.0, 179.66666666666666, 175, 183, 181.0, 183.0, 183.0, 183.0, 0.0695829660899012, 0.0156289865240989, 0.0429457368836109], "isController": false}, {"data": ["04_03_Enter_UserName_password-0", 4, 0, 0.0, 188.25, 181, 197, 187.5, 197.0, 197.0, 197.0, 0.06197706848466067, 0.01392063061667183, 0.05816402618531143], "isController": false}, {"data": ["03_03_Enter Username_Password-0", 29, 0, 0.0, 194.10344827586206, 184, 216, 191.0, 209.0, 214.0, 216.0, 0.36715367280277517, 0.08246615697718583, 0.36034125113944243], "isController": false}, {"data": ["03_06_ClickAddToCart", 55, 0, 0.0, 210.0363636363637, 0, 487, 197.0, 244.0, 358.9999999999993, 487.0, 0.7370283018867925, 3.401296625415416, 0.4697508509326758], "isController": true}, {"data": ["04_10_SignOut-1", 3, 0, 0.0, 203.33333333333334, 188, 223, 199.0, 223.0, 223.0, 223.0, 0.06951685783802572, 0.3426963851233924, 0.042293947688564475], "isController": false}, {"data": ["03_05_ClickProductID", 56, 0, 0.0, 205.4642857142857, 186, 305, 196.5, 255.0, 270.1499999999999, 305.0, 0.7281048470979821, 2.921535935549719, 0.47088616698304553], "isController": true}, {"data": ["02_01_OpenURL", 666, 0, 0.0, 757.7177177177183, 703, 1225, 735.0, 820.3000000000008, 920.0, 1180.570000000001, 6.814693543435997, 33.509473645502915, 3.814799063747058], "isController": true}, {"data": ["04_04_Click_CategoryID", 7, 0, 0.0, 163.14285714285714, 0, 195, 190.0, 195.0, 195.0, 195.0, 0.10876827695510978, 0.3793839928057554, 0.05738861934210731], "isController": true}, {"data": ["04_02_ClickSignIn", 8, 0, 0.0, 193.0, 190, 195, 193.5, 195.0, 195.0, 195.0, 0.12009307213090145, 0.4801963709374766, 0.07177437514073408], "isController": true}, {"data": ["02_Search", 3224, 0, 0.0, 203.0775434243176, 0, 2322, 191.0, 235.0, 279.0, 391.0, 32.97973546651391, 113.5463564949313, 29.389659276317808], "isController": true}, {"data": ["03_03_Enter Username_Password", 59, 0, 0.0, 372.8813559322034, 0, 407, 377.0, 400.0, 403.0, 407.0, 0.7158282982698795, 3.6916531690568055, 1.2019176084661862], "isController": true}, {"data": ["02_03_Click_productID", 631, 0, 0.0, 210.6814580031696, 0, 752, 196.0, 243.0, 343.0, 560.6799999999937, 6.611691482339135, 25.246591828902837, 4.1871126371323495], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4967, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
