var InitChart = function (CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC) {
		/*
        new DropDownItem('折線圖', 'line'),
        new DropDownItem('折線區域圖', 'area'),
        new DropDownItem('散佈圖', 'scatter'),
        new DropDownItem('柱狀圖', 'column')*/
		if(CType=='line'||CType=='area')
			Generate_LineChart(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC)
		if(CType=='scatter')
			Generate_ScatterChart(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC)
		if(CType=='column')
			Generate_LineChart(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC)
}

var Generate_LineChart=function(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC){
	var Type=CType;
	var xAxisType='category';
	if( xAxisIsDate=='1' ||xAxisIsDate==1)
	xAxisType='datetime';
	
	var IsASC=true;	
	if(ASC=='1'||ASC==1)
		IsASC=false;
    if(ASC=="-1" ||ASC==-1)
		IsASC=null;

	$('#Chart_' + CID).highcharts('Chart', {
		chart: {
			type: Type,
			events: {
				selection: function (event) {
					var text,
						label;
					if (event.xAxis) {
						var xMin = Highcharts.numberFormat(event.xAxis[0].min, 2);
						var xMax = Highcharts.numberFormat(event.xAxis[0].max, 2);
						var Res = xMin + '_' + xMax; return false;
					}
				}
			},
			zoomType: 'x'
		},
		plotOptions: {
			series: {
				connectNulls: true,
				//lineWidth: 1,
				events: {
					legendItemClick: function () { }
				}
			}
		},
		legend: {
			enabled: false
		},
		title: {
		  
			text: TitleName
		},
		subtitle: {
			enabled: false,
			text: ''
		},
		tooltip:
		{
			xDateFormat: '%H:%M:%S',
			headerFormat: (xAxisType=='datetime'? xUnit+' : {point.key} '+'<table>':'{point.key} '+xUnit+'<table>')   ,
			pointFormat: '<tr>' +
							'<td  style="color:{series.color}" >{series.name}: </td>' +
							 '<td><b>{point.y:,.2f} '+Unit+'</b></td>' +
					 '</tr>',
			footerFormat: '</table>',
			shared: true,
			useHTML: true
		},
		yAxis: {

			title: {
				text: YName+' '+Unit
				, rotation: 0
				, style: { writingMode: 'tb-rl' }
			},
			plotLines: [{
				value: 0,
				width: 1,
				color: '#808080'
			}]
		},
		xAxis: {
			type:xAxisType,//'datetime',category
			title: {
				text: XName+(xAxisType=='datetime'? '':' '+xUnit),//
			},
			labels: {
				rotation: -45,
			},
			reversed:IsASC,
			categories:(xAxisType=='datetime'? null:[])
			//category:['宜蘭','b','ccc']
			//gridLineWidth: 1,
		},
		series: []
	});
}

var Generate_ScatterChart=function(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC){
	
	var Type=CType;
	var xAxisType='category';
	if( xAxisIsDate=='1' ||xAxisIsDate==1)
	xAxisType='datetime';
	var IsASC=true;	
	if(ASC=='1'||ASC==1)
	IsASC=false;
    if(ASC=="-1" ||ASC==-1)
		IsASC=null;

	$('#Chart_' + CID).highcharts('Chart', {
		chart: {
			type: Type,
			events: {
				selection: function (event) {
					var text,
						label;
					if (event.xAxis) {
						var xMin = Highcharts.numberFormat(event.xAxis[0].min, 2);
						var xMax = Highcharts.numberFormat(event.xAxis[0].max, 2);
						var Res = xMin + '_' + xMax; return false;
					}
				}
			},
			zoomType: 'x'
		},
		plotOptions: {
			series: {
				connectNulls: true,
				//lineWidth: 1,
				events: {
					legendItemClick: function () { }
				}
			}
		},
		legend: {
			enabled: false
		},
		title: {
		  
			text: TitleName
		},
		subtitle: {
			enabled: false,
			text: ''
		},
		tooltip:
		{
			xDateFormat: '%H:%M:%S',
			headerFormat: (xAxisType=='datetime'? xUnit+' : {point.key} '+'<table>':'{point.key} '+xUnit+'<table>')   ,
			pointFormat: '<tr>' +
							'<td  style="color:{series.color}" >{series.name}: </td>' +
							 '<td><b>{point.y:,.2f} '+Unit+'</b></td>' +
					 '</tr>',
			footerFormat: '</table>',
			shared: true,
			useHTML: true
		},
		yAxis: {

			title: {
				text: YName+' '+Unit
				, rotation: 0
				, style: { writingMode: 'tb-rl' }
			},
			plotLines: [{
				value: 0,
				width: 1,
				color: '#808080'
			}]
		},
		xAxis: {
			type:xAxisType,//'datetime',category
			title: {
				text: XName+(xAxisType=='datetime'? '':' '+xUnit),//
			},
			labels: {
				rotation: -45,
			},
			reversed:IsASC,
			categories:(xAxisType=='datetime'? null:[])
			//category:['宜蘭','b','ccc']
			//gridLineWidth: 1,
		},
		series: []
	});
}


var Generate_ColumnChart=function(CType,CID, TitleName, XName, YName,xUnit, Unit,ChartType,xAxisIsDate,ASC){
	
	var Type=CType;
	var xAxisType='category';
	if( xAxisIsDate=='1' ||xAxisIsDate==1)
	xAxisType='datetime';
	var IsASC=true;	
	if(ASC=='1'||ASC==1)
	IsASC=false;
    if(ASC=="-1" ||ASC==-1)
		IsASC=null;

	$('#Chart_' + CID).highcharts('Chart', {
		chart: {
			type: Type,
			events: {
				selection: function (event) {
					var text,
						label;
					if (event.xAxis) {
						var xMin = Highcharts.numberFormat(event.xAxis[0].min, 2);
						var xMax = Highcharts.numberFormat(event.xAxis[0].max, 2);
						var Res = xMin + '_' + xMax; return false;
					}
				}
			},
			zoomType: 'x'
		},
		plotOptions: {
			series: {
				connectNulls: true,
				//lineWidth: 1,
				events: {
					legendItemClick: function () { }
				}
			}
		},
		legend: {
			enabled: false
		},
		title: {
		  
			text: TitleName
		},
		subtitle: {
			enabled: false,
			text: ''
		},
		tooltip:
		{
			xDateFormat: '%H:%M:%S',
			headerFormat: (xAxisType=='datetime'? xUnit+' : {point.key} '+'<table>':'{point.key} '+xUnit+'<table>')   ,
			pointFormat: '<tr>' +
							'<td  style="color:{series.color}" >{series.name}: </td>' +
							 '<td><b>{point.y:,.2f} '+Unit+'</b></td>' +
					 '</tr>',
			footerFormat: '</table>',
			shared: true,
			useHTML: true
		},
		yAxis: {

			title: {
				text: YName+' '+Unit
				, rotation: 0
				, style: { writingMode: 'tb-rl' }
			},
			plotLines: [{
				value: 0,
				width: 1,
				color: '#808080'
			}]
		},
		xAxis: {
			type:xAxisType,//'datetime',category
			title: {
				text: XName+(xAxisType=='datetime'? '':' '+xUnit),//
			},
			labels: {
				rotation: -45,
			},
			reversed:IsASC,
			categories:(xAxisType=='datetime'? null:[])
			//category:['宜蘭','b','ccc']
			//gridLineWidth: 1,
		},
		series: []
	});
}