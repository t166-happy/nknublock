(function(a){(jQuery.browser=jQuery.browser||{}).mobile=/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0,4))})(navigator.userAgent||navigator.vendor||window.opera);
$(document).ready(function(){

	
$('#ForceRefresh').hide();
	
});
String.prototype.replaceAt = function(index, replacement) {
    return this.substr(0, index) + replacement + this.substr(index + replacement.length);
}
IsDown=false;
IsButtonDown=false;

class  NKNUDevice {
	_StopBeep(){
		this.Oscillator.disconnect();
		this.Gain.disconnect();
	}
	constructor() {
		this.IsMobile=false;
		
		if(jQuery.browser.mobile)
			this.IsMobile=true;
		if (navigator.userAgent.match(/(iPod|iPhone|iPad)/) || navigator.userAgent.includes("AppleWebKit") ) 
		{
			this.IsMobile=true;
		}
		if(window.navigator.userAgent.indexOf("Windows NT")!= -1)
			this.IsMobile=false;
		console.log("navigator.userAgent="+navigator.userAgent);
		console.log("IsMobile="+this.IsMobile);
		
		function loopify(uri,cb) {

			var context = new (window.AudioContext || window.webkitAudioContext)(),
			request = new XMLHttpRequest();

			request.responseType = "arraybuffer";
			request.open("GET", uri, true);
			request.onerror = function() {
				cb(new Error("Couldn't load audio from " + uri));
			};
			request.onload = function() {
				context.decodeAudioData(request.response,success,function(err){
					cb(new Error("Couldn't decode audio from " + uri));
				});
			};
			request.send();
			function success(buffer) {
				var source;
				function play(speed) {
				  stop();
				  source = context.createBufferSource();
				  source.connect(context.destination);
				  source.buffer = buffer;
				  source.loop = true;
				  source.playbackRate.value =speed;
				  source.start(0);
				}

				function setSpeed(speed) {
				  if (source) {
				  source.playbackRate.value =speed;
				  }
				}
				function stop() {
				  if (source) {
					source.stop();
					source = null;
				  }
				}

				cb(null,{
				  setSpeed: setSpeed,
				  play: play,
				  stop: stop
				});
			}
		}
		if(!this.IsMobile)
			loopify("sound/N20.wav",ready);
		this.N20Looper=null;
		var thisobj=this;
		function ready(err,loop){

		  if (err) {
			console.warn(err);
		  }
			//console.log(thisobj);
		  
			//console.log(loop);
			thisobj.N20Looper=loop;
			//console.log(thisobj.N20Looper);
		  /*document.getElementById("start").addEventListener("click",function(){
			loop.play();
		  });
		  document.getElementById("stop").addEventListener("click",function(){
			loop.stop();
		  });
		  document.getElementById("ssss").addEventListener("click",function(){
			loop.ssss();
		  });*/
		}
		this.LastClick = 0;
		this.Audioctx=null;
		this.Oscillator=null;
		this.Gain=null;
		this.ScreenL1='';
		this.ScreenL2='';
		this.ScreenL3='';
		this.ScreenL4='';
		this.MagNS=true;
		this.LEDMatrixInit=false;
		this.N20Pin1=2;
		this.N20Pin2=3;
		for(var i=0;i<21;i++){
			
			this.ScreenL1=this.ScreenL1+' ';
			this.ScreenL2=this.ScreenL2+' ';
			this.ScreenL3=this.ScreenL3+' ';
			this.ScreenL4=this.ScreenL4+' ';
		}			
		this.Pin=[];
		this.BeepTimeout=null;
		//A0=14,A1=15,A2=16,A3=17,A4=18,A5=19,A6=20,A7=21
		for(var i=0;i<19;i++){
			this.Pin.push(0);
		}
		
		this.SG90_Degree=[];
		this.SG90_List=[];
		this.SG901 =null;//= new Audio('../sound/SG90-1.wav');
		this.SG902  =null;//= new Audio('../sound/SG90-2.wav');
		if(!this.IsMobile){
			
			this.SG901 = new Audio('sound/SG90-1.wav');
			this.SG902 = new Audio('sound/SG90-2.wav');
		}
		this.SG901_Timer;
		this.SG902_Timer;
		//this.StopBeep
	}
	SetPinState(PinID,Value){
		this.Pin[PinID-2]=Value;
	}
	GetPinState(PinID){
		return this.Pin[PinID-2];
	}
	SetPinDigital(PinID,Value){
		
		if(Value>1 || Value<0)
			return;
		if(!(PinID>=2 && PinID<=21))return;
		if(!(Value==0||Value==1))return;
		if(Value==1)
			this.SetPinState(PinID,255);
		else
			this.SetPinState(PinID,0);
		if(PinID==13){
			if(Value==1){
				m.SetFan('Fan_Inner',1);
				$('.NanoD13_LED').show();
			}
			
			else{
				
				m.SetFan('Fan_Inner',0);
				$('.NanoD13_LED').hide();
			}
		}
		if(PinID==this.N20Pin1 || PinID==this.N20Pin2){
			var P2=this.GetPinState(this.N20Pin1);
			var P3=this.GetPinState(this.N20Pin2);
			console.log('Pid='+PinID+","+this.N20Pin1+"="+P2+","+this.N20Pin2+'='+P3);
			this.SetN20('N20_Outer_1','N20_Inner_1',P3-P2)
		}
	}
	SetPinPWM(PinID,Value){
		if(Value>255 || Value<0)
			return;
		if(PinID!=3 && PinID!=5&& PinID!=6&& PinID!=9& PinID!=10&& PinID!=11)
			return;
		if(PinID==this.N20Pin1 || PinID==this.N20Pin2){
			
			this.SetPinState(PinID,Value);
			var P2=this.GetPinState(this.N20Pin1);
			var P3=this.GetPinState(this.N20Pin2);
			console.log('Pid='+PinID+","+this.N20Pin1+"="+P2+","+this.N20Pin2+'='+P3);
			this.SetN20('N20_Outer_1','N20_Inner_1',P3-P2)
		}
	}
	ActivateAudio(){
		//if(this.Audioctx!=null)
		//	return;
		this.Audioctx=new AudioContext();
		this.Oscillator = this.Audioctx.createOscillator();
		this.Gain = this.Audioctx.createGain();
		//this.Oscillator.connect(this.Gain);
		this.Oscillator.type = "square"
		//this.Gain.connect(this.Audioctx.destination);
		this.Oscillator.frequency.value =440;
		this.Oscillator.start();
	}
	Beep(Gain_val,Freq,ms){
		if(this.BeepTimeout!=null)
		window.clearTimeout(this.BeepTimeout)
		this._StopBeep();
		this.Oscillator.frequency.value =Freq;
		this.Gain.gain.value = Gain_val * 0.01
		
		this.Oscillator.connect(this.Gain);
		this.Gain.connect(this.Audioctx.destination);
		var oct=this.Oscillator;
		var gain=this.Gain;
		if(ms>0)
		{
			this.BeepTimeout=window.setTimeout(this._StopBeep.bind(this),ms);
		}
	}
	StopBeep(){
		
		this.Oscillator.disconnect();
		this.Gain.disconnect();
	}
	USBConnect(ID,LED,IsConnect){
		if(IsConnect)
		{
			$('#'+ID).css('left','-30px');
			$('#'+LED).show();
		}
		else
		{
			m.LEDMatrixInit=false;
			$('#'+ID).css('left','-52px');
			$('#'+LED).hide();
		}
	}
	BlinkRx(ID){
		$('#'+ID).fadeOut(15).fadeIn(15);
	}
	BlinkTx(){
		$('#'+ID).fadeOut(15).fadeIn(15);
	}
	SetN20(ID_O,ID_I,Speed){
		Speed=-Speed;
		if(Speed>255 || Speed<-255)
			return;
		
		if(Speed>0){
			var rate=1+(Speed/255)*0.2;
			if(!this.IsMobile)
				this.N20Looper.play(rate);
			if($('#'+ID_O).css('animation-play-state')!='paused')
			$('#'+ID_O).css('animation-play-state','paused');
			$('#'+ID_I).css('animation','rotatingClockwise linear infinite');
			$('#'+ID_I).css('animation-duration',''+((256-Speed)*40/1000 +1)+'s');
			$('#'+ID_I).css('animation-play-state','running');
		}
		else if(Speed<0)
		{
			var rate=1+((-Speed)/255)*0.2;
			if(!this.IsMobile)
				this.N20Looper.play(rate);
			if($('#'+ID_I).css('animation-play-state')!='paused')
				$('#'+ID_I).css('animation-play-state','paused');
			$('#'+ID_O).css('-webkit-animation','rotatingCounterclockwise '+((256-Math.abs(Speed))*40/1000+1)+'s linear infinite');
			$('#'+ID_O).css('animation-play-state','running');
		}
		else
		{	if(!this.IsMobile && this.N20Looper!=null )
				this.N20Looper.stop();
			//$('#'+ID).css('-webkit-animation','');
			if($('#'+ID_O).css('animation-play-state')!='paused'){
				$('#'+ID_O).css('animation-play-state','paused');
				
			}
			if($('#'+ID_I).css('animation-play-state')!='paused'){
				
				$('#'+ID_I).css('animation-play-state','paused');
			}
		}
	}
	SetFan(ID,OnOFF){
		if(OnOFF==0){
			if($('#'+ID).css('animation-play-state')!='paused')
				$('#'+ID).css('animation-play-state','paused');
		}
		else if(OnOFF==1)
		{
			if($('#'+ID).css('animation-play-state')!='running')
			$('#'+ID).css('animation-play-state','running');
		}
	}
	InitJoyStick(BoxID,ID){
		
		var _self=this;
		var stc=$( "#"+ID );
		var box=$( "#"+BoxID );
		
		
		$('.MainBox').on("contextmenu", function(e) {
			e.preventDefault();
			
		});
		box.bind("touchstart", function(e){
			e.preventDefault();
			IsDown=true;
			
			let date = new Date();
			let time = date.getTime();
			const time_between_taps = 200; // 200ms
			if (time - _self.LastClick < time_between_taps) {
				IsButtonDown=true;
				Send('JoySticker '+Math.round(512)+','+Math.round(512)+','+(IsButtonDown==true?1:0));
			}
			_self.LastClick = time;
		} );
		
		box.bind( "touchend", function(e){
			e.preventDefault();
			IsDown=false;
			 $('#JoyStick').css('left','90px');
			 $('#JoyStick').css('top','85px');
			var X=512;
			var Y=512;
			IsButtonDown=false;
			Send('JoySticker '+Math.round(X)+','+Math.round(Y)+','+(IsButtonDown==true?1:0));
		} );
		box.bind( "touchmove", function(e){
			e.preventDefault();
			
			if(!IsDown)
				return;
			var bcr = box.get(0).getBoundingClientRect();
			var _x = e.originalEvent.touches[0].clientX - bcr.x;
			var _y = e.originalEvent.touches[0].clientY - bcr.y;
			var X=(_x)* 1024/90;
			var Y=(_y)* 1024/90;
			//center90,85
			var l=(_x+90-45);
			var t=(_y+85-45);
			if( Math.sqrt((l-90)*(l-90)+(t-85)*(t-85))>45)
				return;
			 $('#JoyStick').css('left',(_x+90-45)+'px');
			 $('#JoyStick').css('top',(_y+85-45)+'px');
			 
			Send('JoySticker '+Math.round(X)+','+Math.round(Y)+','+(IsButtonDown==true?1:0));
		} );
		 
		 box.mousedown(function(e) {
			e.preventDefault();
			if(e.button==2){
				IsButtonDown=true;
				Send('JoyStickerButton '+(IsButtonDown==true?1:0));
				return;
			}
			IsDown=true;
		  
		});
		
		$('.Module_JoyStick_Box').mouseleave(function(e) {
			e.preventDefault();
			IsDown=false;
			 $('#JoyStick').css('left','90px');
			 $('#JoyStick').css('top','85px');
			var X=512;
			var Y=512;
			IsButtonDown=false;
			Send('JoySticker '+Math.round(X)+','+Math.round(Y)+','+(IsButtonDown==true?1:0));
			
		});
		 $('.Module_JoyStick_Box').mouseup(function(e) {
			e.preventDefault();
			if(e.button==2){
				IsButtonDown=false;
				Send('JoyStickerButton '+(IsButtonDown==true?1:0));
				return;
			}
			IsDown=false;
			 $('#JoyStick').css('left','90px');
			 $('#JoyStick').css('top','85px');
			var X=512;
			var Y=512;
			Send('JoySticker '+Math.round(X)+','+Math.round(Y)+','+(IsButtonDown==true?1:0));
		});
		 
		 box.mousemove(function(e) {
			e.preventDefault();
			if(!IsDown)
				return;
			var X=(e.offsetX)* 1024/90;
			var Y=(e.offsetY)* 1024/90;
			 $('#JoyStick').css('left',(e.offsetX+90-45)+'px');
			 $('#JoyStick').css('top',(e.offsetY+85-45)+'px');
			Send('JoySticker '+Math.round(X)+','+Math.round(Y)+','+(IsButtonDown==true?1:0));
			
		});
	}
	SetR(ID,R){
		var Base=125;
		if(R==0)
			$('#'+ID+'_R').css('background-color','rgba(0,0,0,0.05)')
		else
			$('#'+ID+'_R').css('background-color','rgba(255,0,0,'+((R/255)*(255-Base)+Base)/255+')')
	}
	SetG(ID,G){
		var Base=125;
		if(G==0)
			$('#'+ID+'_G').css('background-color','rgba(0,0,0,0.05)')
		else
			$('#'+ID+'_G').css('background-color','rgba(0,255,0,'+((G/255)*(255-Base)+Base)/255+')')
	}
	SetB(ID,B){
		
		var Base=125;
		if(B==0)
			$('#'+ID+'_B').css('background-color','rgba(0,0,0,0.05)')
		else
			$('#'+ID+'_B').css('background-color','rgba(0,0,255,'+((B/255)*(255-Base)+Base)/255+')')
	}
	SetRGB(ID,R,G,B){
		var Base=125;
		if(R==0&&G==0&&B==0){
			$('#'+ID+'_R').css('background-color','rgba(0,0,0,0.05)')
			$('#'+ID+'_G').css('background-color','rgba(0,0,0,0.05)')
			$('#'+ID+'_B').css('background-color','rgba(0,0,0,0.05)')
		}
		else
		{
			if(R>0)
				$('#'+ID+'_R').css('background-color','rgba(255,0,0,'+((R/255)*(255-Base)+Base)/255+')')
			else
				$('#'+ID+'_R').css('background-color','rgba(255,0,0,0)')
			if(G>0)
				$('#'+ID+'_G').css('background-color','rgba(0,255,0,'+((G/255)*(255-Base)+Base)/255+')')
			else
				$('#'+ID+'_G').css('background-color','rgba(255,0,0,0)')
			if(B>0)
				$('#'+ID+'_B').css('background-color','rgba(0,0,255,'+((B/255)*(255-Base)+Base)/255+')')
			else 
				$('#'+ID+'_B').css('background-color','rgba(255,0,0,0)')
		}
	}
	Set8x8LED(ID,x,y,IsON){
		if(this.LEDMatrixInit==false)
			return;
		if(x>8 || x<1 || y>8 || y<1)
		{
			return;
		}
		var leds=$('#'+ID).children();
		var idx=(y-1)*8+(x-1);
		var cls=$(leds[idx]).attr('class');
		if(IsON|| IsON==1)
		$(leds[idx]).attr('class','Module_LED_Node_R');
		else
		$(leds[idx]).attr('class','Module_LED_Node_G');
	}
	InitHCSR04(LabelID,ObstacleID,XRangeID,YRangeID,X_WidthInPixel=115){
		var obj=$('#'+ObstacleID);
		var XPixelPerTick=X_WidthInPixel/200;
		var YPixelPerTick=70/200 ;
		var XRange=$('#'+XRangeID);
		var YRange=$('#YRange');
		$('#'+XRangeID).on('input', function(){
			
			obj.css('left',XPixelPerTick * ((200-$(this).val()))-9);
			var x=$(this).val();
			
			if(YRange.val()>155 || (XRange.val()<=30 &&YRange.val()<20) ){
				Send('HCSR04 '+0);
				$('#'+LabelID).html('-');
			}
			else{
				Send('HCSR04 '+$(this).val());
				$('#'+LabelID).html(x);
			}
				
		});
		$('#'+YRangeID).on('input', function(){
			obj.css('top',YPixelPerTick * (($(this).val()))-28);
			
			if(YRange.val()>155 || (XRange.val()<=30 &&YRange.val()<20) ){
				
				Send('HCSR04 '+0);
				$('#'+LabelID).html('-');
			}
			else{
				Send('HCSR04 '+XRange.val());
				$('#'+LabelID).html(XRange.val());
			}
		});
	
	}
	
	SetSG90(id,angle)
	{
		
		angle=180-angle;
		if(angle>180 || angle<0)
			return;
		//$( ".Module_SR04_Out_WiFi" ).effect( "highlight",{ times:2, distance:5},100);
		//$( ".Module_SR04_In_WiFi" ).effect( "highlight",{ times:2, distance:5},100);
		var Find=false;
		var Last_Degree=90;
		for(var i=0;i<this.SG90_List.length;i++){
			if(this.SG90_List[i]==id){
				Last_Degree=this.SG90_Degree[i]
				if(Last_Degree!=angle)
				if((Last_Degree-angle)>0){
					if(this.SG901_Timer!=null)
						clearTimeout(this.SG901_Timer);
					if(this.SG902_Timer!=null)
						clearTimeout(this.SG902_Timer);
					if(!this.IsMobile)
					{
						this.SG901.currentTime = 0;
						this.SG901.play();
						var rate=(Math.abs(Last_Degree-angle)/90)*this.SG901.duration;
						if(rate<0.1)
							rate=0.1;
						this.SG901_Timer=setTimeout(() => {this.SG901.pause();}, rate*1000);
					}
				}else{
					if(this.SG901_Timer!=null)
						clearTimeout(this.SG901_Timer);
					if(this.SG902_Timer!=null)
						clearTimeout(this.SG902_Timer);
					if(!this.IsMobile)
					{
						this.SG902.currentTime = 0;
						this.SG902.play();
						var rate=(Math.abs(Last_Degree-angle)/90)*this.SG902.duration;
						if(rate<0.1)
							rate=0.1;
						this.SG902_Timer=setTimeout(() => {this.SG902.pause();}, rate*1000);
					}
				}
				this.SG90_Degree[i]=angle;
				Find=true;
				break;
			}
		}
		if(!Find){
			this.SG90_Degree.push(90);
			this.SG90_List.push(id);
		}


		//var deg=getRotationDegrees($('#'+id));
		var ms=(Math.abs(Last_Degree-angle)*500/180);
		$('#'+id).css('transition-duration',ms+'ms');
		$('#'+id).css('transform','rotate('+(90-angle)+'deg)');
	}
	ClearOLED(ID){
	}
	SetOLED(ID,x,y,test){
		if(y==1)
		{	
			var c=0;
			for(var i=0;i<21;i++){
				if((i>=x-1) ){
					
					if(c<test.length)
						this.ScreenL1=(this.ScreenL1.replaceAt(i, test.charAt(c))); 
					else
						this.ScreenL1=(this.ScreenL1.replaceAt(i, ' ')); 
					c++;
				}
			}
		}
		if(y==2)
		{
			var c=0;
			for(var i=0;i<21;i++){
				if(i>=x-1 ){
					if(c<test.length)
						this.ScreenL2=(this.ScreenL2.replaceAt(i, test.charAt(c))); 
					else
						this.ScreenL2=(this.ScreenL2.replaceAt(i, ' ')); 
					c++;
				}
			}
		}
		if(y==3)
		{
			var c=0;
			for(var i=0;i<21;i++){
				if(i>=x-1 ){
					if(c<test.length)
						this.ScreenL3=(this.ScreenL3.replaceAt(i, test.charAt(c))); 
					else
						this.ScreenL3=(this.ScreenL3.replaceAt(i, ' ')); 
					c++;
				}
			}
		}
		if(y==4)
		{	
			var c=0;
			for(var i=0;i<21;i++){
				if(i>=x-1 ){
					if(c<test.length)
						this.ScreenL4=(this.ScreenL4.replaceAt(i, test.charAt(c))); 
					else
						this.ScreenL4=(this.ScreenL4.replaceAt(i, ' ')); 
					c++;
				}
			}
		
		}
		var t=this.ScreenL1+"\r\n"+this.ScreenL2+"\r\n"+this.ScreenL3+"\r\n"+this.ScreenL4+"\r\n";
	
		$('#'+ID).html(t);
	}
	GetMagNS(){
		return this.MagNS;
	}
	SetMagNS(v){
		this.MagNS=v;
	}
	InitHall(LabelID,RangeID,MagID){
		var obj=this;
		var Lab=$('#'+LabelID);
		Lab.html(1023-$('#'+RangeID).val());
		$('#'+RangeID).on('input', function(){
			
			var val=parseInt($(this).val());
			if(obj.GetMagNS()){
				val=511-val+512;
				if(val<512) val=512;
			}
			Lab.html(val);
			Send('Hall '+val);
				
		});
		$('#'+MagID).on('click', function(){
			if(obj.GetMagNS()==true){
				
				$('#'+MagID).css('transform','scale(0.8) rotate(180deg)');
				obj.SetMagNS(false);
			}
			else{
				$('#'+MagID).css('transform','scale(0.8) rotate(0deg)');
				obj.SetMagNS(true);
			}
			
			var val=$('#'+RangeID).val();
			if(obj.GetMagNS()){
				val=511-val+512;
				if(val<512) val=512;
			}
			Lab.html(val);
			Send('Hall '+val);
			
		});
	
	}
	InitGY30(LabelID,RangeID,LightID){
		
		var Max=5000;
		var obj=this;
		var Lab=$('#'+LabelID);
		Lab.html((Max-$('#'+RangeID).val())+'lx');
		
		$('#'+LightID).css('filter','saturate('+(((Max-$('#'+RangeID).val())/Max)*100+40)+'%)');
		$('#'+RangeID).on('input', function(){
			
			var val=Max-$(this).val();
			
			Lab.html(val+'lx');
			if(val==0)
				$('#'+LightID).css('filter','saturate(0%)');
			
			else
				$('#'+LightID).css('filter','saturate('+((val/Max)*100+40)+'%)');
			
			Send('GY30 '+val);
				
		});
	
	}
	
	
	InitDHT(HValue,HRange,TValue,TRange,Pin){
		$('#'+HRange).on('input', function(){
			
			var val=$(this).val();
			$('#'+HValue).html(val+"%");
			Send('Humidity '+val+' '+Pin);
				
		});
	
		$('#'+TRange).on('input', function(){
			
			var val=$(this).val();
			$('#'+TValue).html(val+"°C");
			Send('Temp '+val+' '+Pin);
				
		});
	}
}
