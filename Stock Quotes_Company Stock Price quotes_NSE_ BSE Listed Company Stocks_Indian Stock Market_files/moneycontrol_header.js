/*!
* hoverIntent v1.10.1 // 2019.10.05 // jQuery v1.7.0+
* http://briancherne.github.io/jquery-hoverIntent/
*
* You may use hoverIntent under the terms of the MIT license. Basically that
* means you are free to use hoverIntent as long as this header is left intact.
* Copyright 2007-2019 Brian Cherne
*/
!function(factory){"use strict";"function"==typeof define&&define.amd?define(["jquery"],factory):"object"==typeof module&&module.exports?module.exports=factory(require("jquery")):jQuery&&!jQuery.fn.hoverIntent&&factory(jQuery)}(function($){"use strict";function track(ev){cX=ev.pageX,cY=ev.pageY}var cX,cY,_cfg={interval:100,sensitivity:6,timeout:0},INSTANCE_COUNT=0,compare=function(ev,$el,s,cfg){if(Math.sqrt((s.pX-cX)*(s.pX-cX)+(s.pY-cY)*(s.pY-cY))<cfg.sensitivity)return $el.off(s.event,track),delete s.timeoutId,s.isActive=!0,ev.pageX=cX,ev.pageY=cY,delete s.pX,delete s.pY,cfg.over.apply($el[0],[ev]);s.pX=cX,s.pY=cY,s.timeoutId=setTimeout(function(){compare(ev,$el,s,cfg)},cfg.interval)};$.fn.hoverIntent=function(handlerIn,handlerOut,selector){var instanceId=INSTANCE_COUNT++,cfg=$.extend({},_cfg);$.isPlainObject(handlerIn)?(cfg=$.extend(cfg,handlerIn),$.isFunction(cfg.out)||(cfg.out=cfg.over)):cfg=$.isFunction(handlerOut)?$.extend(cfg,{over:handlerIn,out:handlerOut,selector:selector}):$.extend(cfg,{over:handlerIn,out:handlerIn,selector:handlerOut});function handleHover(e){var ev=$.extend({},e),$el=$(this),hoverIntentData=$el.data("hoverIntent");hoverIntentData||$el.data("hoverIntent",hoverIntentData={});var state=hoverIntentData[instanceId];state||(hoverIntentData[instanceId]=state={id:instanceId}),state.timeoutId&&(state.timeoutId=clearTimeout(state.timeoutId));var mousemove=state.event="mousemove.hoverIntent.hoverIntent"+instanceId;if("mouseenter"===e.type){if(state.isActive)return;state.pX=ev.pageX,state.pY=ev.pageY,$el.off(mousemove,track).on(mousemove,track),state.timeoutId=setTimeout(function(){compare(ev,$el,state,cfg)},cfg.interval)}else{if(!state.isActive)return;$el.off(mousemove,track),state.timeoutId=setTimeout(function(){!function(ev,$el,s,out){var data=$el.data("hoverIntent");data&&delete data[s.id],out.apply($el[0],[ev])}(ev,$el,state,cfg.out)},cfg.timeout)}}return this.on({"mouseenter.hoverIntent":handleHover,"mouseleave.hoverIntent":handleHover},cfg.selector)}});


//Global Variables
var AFTERLOGINCALLBACK = '';
var USERNMMC = '';
var LOGIN_API = 'http://www.moneycontrol.com/portfolio_new/mc_login_check.php';
var SITEURL = "https://"+window.location.hostname+"/";
var SITEURL_BS = "http://"+window.location.hostname;
var MC_URL = 'http://www.moneycontrol.com/';

/* WAP - Get MC App / Open in App */
var is_mc_app_strip_activated = false;	/* Use for Header Strip Banner Activation - [ true / false ] */
var is_mc_app_sticky_buttons_activated = true;	/* Use for Sticky Buttons Activation - [ true / false ] */

$(document).ready(function() {
	USERNMMC = readCookie("nnmc");

	if($('.sub1').length > 0){
		$('.sub1').hover(function(){
				headerTopPopups();
				$(this).find('.submenus').fadeIn();
			},function(){
				$(this).find('.submenus').hide();	
		});
	}

	function searchlang_click() {
		$( '.searchlang' ).click(function(){
			$(this).toggleClass( 'activemn' );
			$(this).find( '.srchCat_DDLbx' ).slideToggle();
		}).mouseleave(function(e) {
			$(this).find( '.srchCat_DDLbx' ).slideUp();
			$(this).removeClass( 'activemn' );
		});
	}
	searchlang_click();

	$( '.iconpancake' ).click(function(){
		$( '.menu_tab_block .menu_tabs.wap_three_tabs li, .menu_tab_block .menu_tabs li, .menu_bottom_block .menu_tabs li' ).removeClass( 'current' );
	});

	$( '.menu_tabs.wap_three_tabs li.popuplink, .menu_bottom_block .menu_tabs li' ).click( function() {
		$(this).toggleClass( 'current' );
	});

	if( $( '.sign_wrapmenu' ).length > 0 ) {
		$( ".sign_wrapmenu a" ).click( function( event ) {
			event.preventDefault();
			$(this).parent().addClass( "current" );
			$( ".pancakScrl" ).addClass( "menuheight" );
			$(this).parent().siblings().removeClass( "current" );
			var tab = $(this).attr( "href" );
			$( ".menu_tab_submenu" ).not(tab).css( "display", "none" );
			$(tab).fadeIn();
		});
	}

	function submenu_div_click() {
		if( $( '.submenu_div' ).length > 0 ) {
			$( '.submenu_div' ).click( function( j ) {
				var dropDown = $(this).closest( '.menutable li' ).find( '.hamburger_submenu' );
				$(this).closest( '.menutable' ).find( '.hamburger_submenu' ).not(dropDown).slideUp();
				if( $(this).hasClass( 'active' ) ) {
					$(this).removeClass( 'active' );
				} else {
					$(this).closest( '.menutable' ).find( '.submenu_div.active' ).removeClass( 'active' );
					$(this).addClass( 'active' );
				}
				dropDown.stop(false, true).slideToggle();
				j.preventDefault();
			});
		}
	}
	submenu_div_click();

	function last_accordion_menu_click() {
		$( ".last_accordion_menu" ).click(function() {
			$( '.pancakScrl' ).animate({ scrollTop: $( "#accord_last_div" ).offset().top}, 'slow' );
		});
	}
	last_accordion_menu_click();

	/* When User clicks on User Profile icon from Top Navigation */
	if($('.icon-user').length > 0){
		$('.icon-user').click(function(){

			GAEventTracker( 'Navigation', 'Top', 'profile_menu_wap' );

			$('div#autosugg_mc_mobile, .pancakemenu').hide();	
			if($('.ic-search').hasClass('icon-close')){
				$('.ic-search').removeClass("icon-close");
			}
			if($('.iconpancake').hasClass('tpMenucl')){
				$('.iconpancake').removeClass("tpMenucl");
			}
			
			$(".usermenus").toggle();
			//$(this).find(".usermenus").toggle();
		});
	}

	if( $( '.toptab1' ).length > 0 ) {
		$( '.toptab1' ).hover(function() {
			headerTopPopups();

			/* Implementation for Defer image Specials tab. -> Start */
			$( '.toptab1 .common_dropmenu .app_banner img' ).each( function() {
				/* Checks, if data-src attribute is present */
				if( $(this).attr( 'data-src' ) ) {
					/* Checks, if data-src and src attributes are not same */
					if( $(this).attr( 'src' ) !== $(this).attr( 'data-src' ) ) {
						$(this).attr( 'src', $.trim( $(this).attr( 'data-src' ) ) );
					}
				}
			});
			/* End <- Implementation for Defer image Specials tab. */

			$(this).find( '.common_dropmenu' ).show();
		},function(){
			$(this).find( '.common_dropmenu' ).hide();
		});
	}

	if($('.subscriptionblock').length > 0){
		var premiumSlider = $('.subscriptionblock .app_banner').bxSlider({
			pager:false,   
			slideMargin:5,  
			minSlides: 3, 
			maxSlides: 4, 
			slideWidth: 230,  
			infiniteLoop:true, 
			moveSlides:1, 
		});
	}

	/*
	if( $( '.splist' ).length > 0 ) {
		var spec_slider = $( '.splist' ).bxSlider({
			pager:false,   
			slideMargin:15,  
			minSlides:6, 
			maxSlides:6,
			slideWidth:145,  
			infiniteLoop:true, 
			moveSlides:1, 
		});
	}
	*/

	if( $( '.toptab2' ).length > 0 ) {
		$( '.toptab2' ).hover(function(){
			headerTopPopups();
			if( $( '.common_dropmenu' ).length > 0 ) {
				$(this).find( '.common_dropmenu' ).show();
				premiumSlider.reloadSlider();
			}
		},function(){
			if( $( '.common_dropmenu' ).length > 0 ) {
				$(this).find( '.common_dropmenu' ).hide();
			}
		});
	}

	/* A11Y: Added on keydown Event */
	if( $( '.toptab3' ).length > 0 ) {
		$( '.toptab3' ).hover(function(){
			headerTopPopups();

			/* Implementation for Defer image Specials tab. -> Start * /
			$( '.toptab3 .common_dropmenu .splist img' ).each( function() {
				/* Checks, if data-src attribute is present * /
				if( $(this).attr( 'data-src' ) ) {
					/* Checks, if data-src and src attributes are not same * /
					if( $(this).attr( 'src' ) !== $(this).attr( 'data-src' ) ) {
						$(this).attr( 'src', $.trim( $(this).attr( 'data-src' ) ) );
					}
				}
			});
			/* End <- Implementation for Defer image Specials tab. */

			$(this).find('.common_dropmenu').show();
			/* spec_slider.reloadSlider(); */
		},function(){
			$(this).find('.common_dropmenu').hide();
		})
		.on('keydown', function (e) {
			const $menu = $(this).find('.common_dropmenu'); // define menu here
			const $button = $(this).find('.specialsbutton'); // button that triggers dropdown
			if( e.key === "Enter" || e.key === " " || e.keyCode === 32 ) {
				e.preventDefault();
				headerTopPopups();

				// todo call ajax for element
				$menu.show();

				// Move focus to first focusable element inside dropdown
				const $firstLink = $menu.find('a, button').first();
				if( $firstLink.length ) {
					setTimeout(() => $firstLink.focus(), 50);
				}
			}
			if( e.key === "Escape" || e.keyCode === 27 ) {
				e.preventDefault();
				$menu.hide();
				$button.focus(); // return focus to Specials button
			}
		});
	}
	

	if($(window).width() <= 1024){
		/*if($('.stickymiddle').length > 0){
			$('.stickymiddle ul li').hover( function(){
				$(this).find('.stickysub').show();
				$('a', this).addClass('actlink');
			}, function(){
				$(this).find('.stickysub').hide();
				$('a', this).removeClass('actlink');
			});
		}*/
	}

	/*
	var navloc = $('.headBotm').offset().top;
	if($(window).width() > 1024){
		if($('.headBotm').length > 0){
			$(window).scroll(function(){
				if($(window).scrollTop() > navloc) {
					$('.headBotm').addClass('stickymenu');
					tophover();
					$('.stickysub').hide();
				} else {
					$('.stickysub.db.actlink').show();
					$('.headBotm').removeClass('stickymenu');
					$(".searchbox").hide();
					$('.ic-search').removeClass('icon-close');
					$('.activelink').unbind('mouseenter mouseleave');
				}
			});
		}
	}
	*/

	/* When User clicks on Search icon from Top */
	if( $( '.ic-search' ).length > 0) {
		$( '.ic-search' ).click( function(){
			// $( 'div.pancakemenu, #mc_mobile_usermenus' ).hide();
			$( '#mc_mobile_usermenus' ).hide();
			$( ".bodyhiddn" ).removeClass();
			$( '.pancakemenu' ).removeClass("active");
			$( '.iconpancake' ).removeClass("tpMenucl");

			if( $( '.iconpancake' ).hasClass( 'tpMenucl' ) ) {
				$( '.iconpancake' ).removeClass( "tpMenucl" );
			}
			$( "#autosugg_mc_mobile" ).toggle();
			$(this).toggleClass( "icon-close" );

			/* MON-3125 - Trending stocks in Search Box on WAP: Contd. */
			if( $( "#autosugg_mc_mobile" ).is( ":visible" ) ) {
				$( "#form_mobile_topsearch #search_str" ).focus();
				getAutosuggesionHeader( '#form_mobile_topsearch' );
			}
		});
	}

	if($('.icpancakeblock #stickysrchCatSelected').length > 0){
		$('.icpancakeblock #stickysrchCatSelected').click( function(){
			$('.srchCat_DDL').toggle();
		});
	}
	
	/*if($('#ul_srchCat_DDL li a').length > 0){
		$('#ul_srchCat_DDL li a').click(function(e) {
            $('#ul_srchCat_DDL li a').removeClass('active');
			$(this).addClass('active');
			
			if($('#ul_srchCat_DDL li a.active').length > 0){
				$("#srchCatSelected").html($('#ul_srchCat_DDL li a.active').text()+' <span class="catDdl_Arrow"></span>');
				$("#form_topsearch #topsearch_type").val($('#ul_srchCat_DDL li a.active').attr('rel'));
				//$("#srch").slideUp();
				$("#srch").show();
			}
			return false;
        });
	}*/
	
	if($("#autosugg_mc1").length > 0){
		$("#autosugg_mc1").mouseleave(function(e) {
			$("#autosugg_mc1").fadeOut();
			return false;
		});
	}

	if($( ".trend_searchbx" ).length > 0){
		$( ".trend_searchbx" ).mouseleave(function(e) {
			$( " .trend_searchbx" ).fadeOut();
			return false;
		});
	}

	if($(".myaccpop").length > 0){
		$(".myaccpop").mouseleave(function(e) {
			$('.myaccpop').parent('div.dropdown').removeClass('open'); //$(".myaccpop").fadeOut();
			return false;
		});
	}

	/* When User clicks on burger icon from Top Navigation */
	if( $( '.iconpancake' ).length > 0 ) {

		$( ".iconpancake" ).click(function() {

			GAEventTracker( 'Navigation', 'Top', 'ham_menu_wap' );

			var moneycontrol_hamburger_menu_mobile_request;
			if( moneycontrol_hamburger_menu_mobile_request != null ) { 
				moneycontrol_hamburger_menu_mobile_request.abort();
				moneycontrol_hamburger_menu_mobile_request = null;
			}

			var div_pancakemenu = document.getElementById( "pancakemenu" );

			if( div_pancakemenu.innerHTML.trim() === "" ) {
				moneycontrol_hamburger_menu_mobile_request = $.ajax({
					url : 'https://www.moneycontrol.com/commonstore/commonfiles/moneycontrol_hamburger_menu_mobile.php?classic=true',
					type : "POST",
					dataType : "html",
					cache: true,
					error: function( obj, errorMsg, d ) {
						/* alert( 'Unable to process request - ' + errorMsg + '- ' + d ); */
						console.log ( 'Unable to process request - ', errorMsg, '- ', d );
					},
					success : function( html_body ) {
						if( html_body.length > 10 ) {
							$( '.pancakemenu' ).html( html_body );
							// $( '.pancakemenu' ).show();

							$('div#autosugg_mc_mobile, #mc_mobile_usermenus').hide();
							if($('.ic-search').hasClass('icon-close')){
								$('.ic-search').removeClass("icon-close");
							}

							$( '.iconpancake' ).toggleClass('tpMenucl');
							// $( ".pancakemenu" ).toggle();

							$( ".pancakemenu" ).toggleClass( "active" );
							$( '.over' ).toggleClass( 'overlaybg' );
							$( 'body' ).toggleClass( 'bodyhiddn' );
							$( '.hamburger_submenu' ).hide();
							$( '.menu_tab_submenu' ).hide();

							/* Multiple Elements for Remove Ads Slots */
							if( $( '.fadeslider' ).length) {
								$( '.fadeslider' ).slick({
									dots: false,
									autoplay: true,
									infinite: true,
									speed: 300,
									fade: true,
									arrows: false,
									slidesToShow: 1,
									slidesToScroll: 1,
									cssEase: 'linear'
								});
							}

							update_user_details();

							submenu_div_click();

							searchlang_click();

							last_accordion_menu_click();

						}
					}
				});
			} else {

				$( '.iconpancake' ).toggleClass('tpMenucl');
				// $( ".pancakemenu" ).toggle();

				$( ".pancakemenu" ).toggleClass( "active" );
				$( '.over' ).toggleClass( 'overlaybg' );
				$( 'body' ).toggleClass( 'bodyhiddn' );
				$( '.hamburger_submenu' ).hide();
				$( '.menu_tab_submenu' ).hide();

			}

			/* Generate Get App Link bassed on User Device -> Start */
				var userAgent=navigator.userAgent.toLowerCase();
				if( ( userAgent.search( "iphone" ) > -1 ) || ( userAgent.search( "ipod" ) > -1 ) || ( userAgent.search( "ipad" ) > -1 ) ) {
					$( ".getAppModel" ).attr( 'href', "https://n7tuy.app.goo.gl/home?utm_source=MC_GetApp&utm_medium=MC_WAP&utm_campaign=GetApp_Button" ); 
				}
				if( ( userAgent.search( "android" ) > -1 ) ) {
					$( ".getAppModel" ).attr( 'href', "https://wz7ux.app.goo.gl/app?utm_source=MC_GetApp&utm_medium=MC_WAP&utm_campaign=GetApp_Button" ); 
				}
			/* End <- Generate Get App Link bassed on User Device */
		});
	}

	if( $( '.over' ).length > 0 ) {
		$( '.over' ).click(function(){
			$( '.iconpancake' ).removeClass( 'tpMenucl' );
			$( ".pancakemenu" ).removeClass( "active" );
			$( '.over' ).removeClass( 'overlaybg' );
			$( 'body' ).removeClass( 'bodyhiddn' );
			$( '.hamburger_submenu' ).hide();
			$( '.menu_tab_submenu' ).hide();
		});	
	}

	$(".btn-close").click(function(){
		$(this).closest('.dropdown').removeClass('open')
	});
	
	$('.dropdown-menu').click( function(e){
		e.stopPropagation();
	});

	/* WAP - Global search - Trending element hides => Commeneted out below section */
	/*
	$(window).scroll(function(){
		/* Runs Only for Mobile * /
		if( $(window).width() <= 767 ) {

			/* Hide Trending Search box -> Start * /
				if( $( '.trend_searchbx' ).length ) {
					if( $( '.trend_searchbx' ).css( 'display' ) == 'block' ) {
						$( '.trend_searchbx' ).hide();
					}
				}
			/* End <- Hide Trending Search box */

			/* Hide Auto Suggest Search box -> Start * /
				if( $( '#autosugg_mc1' ).length ) {
					if( $( '#autosugg_mc1' ).css( 'display' ) == 'block' ) {
						$( '#autosugg_mc1' ).css( 'display', 'none' );
					}
				}
			/* End <- Hide Auto Suggest Search box * /
		}
	});
	*/

	/* Aditya Birla Group Campaign Banner -> Start */
		if( $( '.aditya_birla_group_campaign_banner' ).length > 0 ) {

			var user_token_normal = readCookie( 'token-normal' );
			var mcpro = readCookie( 'mcpro' ); 

			if( user_token_normal != '' ) {	/* Runs for Log-in User Only */
				if( mcpro == undefined || mcpro == '' || mcpro == '0' ) {	/* Runs for Non Pro User Only */

					var ajax_link = 'https://www.moneycontrol.com/techmvc/mc_widgets/aditya_birla_group_campaign_banner?user_token=' + user_token_normal + '&classic=true';

					$.ajax({
						url : ajax_link,
						type : "POST",
						dataType : "html",
						crossDomain : true,
						success : function( html_data ) {
							if( html_data.length > 0 ) {
								$( '.aditya_birla_group_campaign_banner' ).html( html_data );
								$( '.aditya_birla_group_campaign_banner' ).show();
							}
						}
					});
				}
			}
		}
	/* End <- Aditya Birla Group Campaign Banner */

	/* WAP - Get MC App Installation Checks -> Start */
		var width = document.documentElement.clientWidth;

		/* Runs Only for WAP */
		if( width <= 768 ) {
			var is_checks_mc_app = true;
			var mobile_operating_system = get_mobile_operating_system();
			var is_get_mc_app_cookie_exists = false;
			var get_mc_app_cookie_name = 'MC_WAP_GET_APP_LOGIC_' + get_current_date();
			var get_mc_app_cookie_object = readCookie( get_mc_app_cookie_name );	/* Get Cookie Value */
			var is_microsite_page = $.trim( $( '#is_microsite_page' ).val() );
			var is_display_get_open_app_sticky_button = $.trim( $( '#is_display_get_open_app_sticky_button' ).val() );
			var page_url = window.location.href;

			$( '#get_open_app_result #mobile_operating_system' ).html( 'Mobile Operating System = ' + mobile_operating_system );

			/* Checks for Cookie is exists OR not? */
			if( get_mc_app_cookie_object == '1' ) {
				is_get_mc_app_cookie_exists = true;
			}

			/* Checks for News Microsite Page */
			if( is_microsite_page == '1' ) {
				is_checks_mc_app = false;
			}


			/* Checks for Microsite Pages */
			if( page_url != '' ) {
				/* Checks for /msite/ Microsite Page */
				if( page_url.indexOf( '/msite/' ) > -1 ) {
					is_checks_mc_app = false;
				}

				/* Checks for /ms/ Microsite Page */
				if( page_url.indexOf( '/ms/' ) > -1 ) {
					is_checks_mc_app = false;
				}
			}

			/* Hide Open App / Get App button funtionality */
			if( is_display_get_open_app_sticky_button == 'false' ) {
				is_checks_mc_app = false;
			}

			$( '#get_open_app_result #cookie_object' ).html( 'Cookie Name = ' + get_mc_app_cookie_name + ' | Cookie Value = ' + get_mc_app_cookie_object  + ' | Cookie Exists = ' + is_get_mc_app_cookie_exists );

			if( mobile_operating_system != 'ios' && is_get_mc_app_cookie_exists == false && is_checks_mc_app == true ) {
				window.addEventListener( 'load', () => {

					/* Generate Open APP Button Link */
					generate_open_app_button_link();

					/* Check to see if the API is supported. */
					if( 'getInstalledRelatedApps' in navigator ) {
						checkForMCApps();

					} else {
						if( is_mc_app_strip_activated == true ) {
							$( '.responsive_true' ).addClass( 'getapp_mobheader' );
							$( '#fixedheader' ).addClass( 'getapp_strip' );
							$( '.header_get_app_strip' ).show();
							$( '#get_open_app_result #final_output' ).html( 'Displays Get App Strip' );
						}

						if( is_mc_app_sticky_buttons_activated == true ) {
							$( '.get_app_sticky_btn' ).show();
							$( '#get_open_app_result #final_output' ).html( 'Displays Get App Sticky Button' );
						}
					}
				});
			}
		}
	/* End <- WAP - Get MC App Installation Checks */

	/* WAP - Get MC App Close Button -> Start */
		$(".mcApp_strip .close_btn").on( "click", function() {
			var get_mc_app_cookie_name = 'MC_WAP_GET_APP_LOGIC_' + get_current_date();

			GAEventTracker( 'Get App_X', 'Click', window.location.href );

			mctop_setCookie( get_mc_app_cookie_name, '1', '1' );	/* Create Cookie */

			$( '#mcApp_strip' ).hide();
			$( '.icpancakeblock' ).removeClass( 'getapp_strip' );
			$( '.responsive_true' ).removeClass( 'getapp_mobheader' );
		});
	/* End <- WAP - Get MC App Close Button */

});

document.addEventListener( "DOMContentLoaded", () => {
	/* Check for International Elements -> Start */
		if( document.getElementsByClassName( 'hide_in_international' ) !== null ) {
			var country_code = document.getElementById( 'country_code' ).value;
			if( country_code != '' ) {
				if( country_code != 'IN' ) {
					const hide_in_international_collection = document.getElementsByClassName( 'hide_in_international' );
					if( hide_in_international_collection.length > 0 ) {
						for( i = 0; i < hide_in_international_collection.length; i++ ) { hide_in_international_collection[i].style.display = 'none'; }
					}
				}
			} else {
				var ajax_link = 'https://www.moneycontrol.com/monitoring/get_akamai_edgescape.php?classic=true';
				var opts = {
					method: 'GET',
					headers: {}
				};
				fetch( ajax_link, opts ).then( function ( response ) {
					return response.json();
				})
				.then( function ( json_obj ) {
					let country_code = null;
					if( json_obj.hasOwnProperty( 'akamai_list' ) ) {
						country_code = json_obj.akamai_list.country_code;
						document.getElementById( 'country_code' ).value = country_code;
						if( country_code != 'IN' ) {
							const hide_in_international_collection = document.getElementsByClassName( 'hide_in_international' );
							if( hide_in_international_collection.length > 0 ) {
								for( i = 0; i < hide_in_international_collection.length; i++ ) { hide_in_international_collection[i].style.display = 'none'; }
							}
						}
					}
				});
			}
		}
	/* End <- Check for International Elements */
});

/* Free Trial popup -> Start */
	function subscribe_to_freePopup( selected_product ) {
		var user_id = readCookie( 'nnmc' );

		if( user_id == "" || user_id == null || user_id == 'null' || user_id == undefined ) {
			if( readCookie( 'redthome' ) == 1 && !readCookie( 'nnmc' ) ) {
				var accountLink = "https://accounts.moneycontrol.com/mclogin/?ref=" + location.href;
				$( "#ifval" ).val( "495px" );
				$( "#myframe" ).attr( 'src', accountLink );
				$( "#LoginModal" ).modal();
			}
			mctop_setCookie( 'redthome', 2 );	/* Update Cookie */
		} else {
			mctop_setCookie( 'redthome', 3 );	/* Update Cookie */
			subscribe_to_freeT( selected_product );
		}
	}
	function subscribe_to_freeT( selected_product ) {
		var url = 'https://payments.moneycontrol.com/payment.php';
		var ftform = $('<form action="' + url + '" method="post" name="formred">' +
			'<input type="hidden" name="payment_gateway" id="payment_gateway" value="payu" />' +
			'<input type="hidden" name="selected_product[]" id="selected_product" value="' + selected_product +'" />' +
			'<input type="hidden" name="back_url" id="back_url" value="'+ window.location.href +'" />' +
			'<input type="hidden" name="medium" id="medium" value="web" />' +
			'<input type="hidden" name="redirect_url" id="redirect_url" value="'+ window.location.href +'" />' +
			'<input type="hidden" name="coupon_code" id="coupon_code" value="TRYPRO" />' +
			'<input type="hidden" name="campaign_url" value="'+ window.location.href +'" />' +
			'<input class="source_platform" type="hidden" name="source_platform" id="source_platform" value="web" />' +
			'</form>');
		$( 'body' ).append( ftform );
		ftform.submit();
	}
	function close_ve_postmsg() {
		$( "#ve_postmsg" ).modal( 'hide' );
	}
/* End <- Free Trial popup */

function update_user_details() {

	var mcpro = readCookie( 'mcpro' );
	var mcproplus = readCookie( 'mcproplus' );

	if( readCookie( 'nnmc' ) ) {
		var usernnmc = readCookie( 'nnmc' );
		usernnmc = $.trim(usernnmc);
		let nnmc = usernnmc;

		if( $.trim( usernnmc ) == 'Guest' || $.trim( usernnmc ) == 'guest' ) {
			$( 'div.myaccpop' ).remove();
		}

		usernnmc = usernnmc.replace("%40","@");
		usernnmc = usernnmc.replace(/\+/g, " ");

		let display_name = convertStringToCamelCase( usernnmc );

		$( '.user_after_login .userlink' ).attr( "title", display_name );

		if( display_name.length > 9 ) {
			$( '.user_after_login .usr_nm' ).text( "Hi " + display_name.substring( 0, 9 ) + ' ...' );
		} else {
			$( '.user_after_login .usr_nm' ).text( "Hi " + display_name );
		}

		if( usernnmc != false && usernnmc != 'false' && usernnmc != '' ) {

			if( $( '.mobile_user_name' ).length ) {
				var dispnm = usernnmc;
				if( usernnmc.length > 6 ) {
					dispnm = usernnmc.substr( 0, 6 ) + '..';
				}

				$( 'a#mobile_usr_nm' ).text( "Hi " + dispnm );
				$( '.mobile_user_name .a_tag' ).attr( 'title', usernnmc );

				$( '.mobile_user_name .image_tag' ).attr({
					alt: usernnmc,
					title: usernnmc
				});

				$( '.mobile_user_name .span_tag' ).text( usernnmc );
			}

			$( 'div.blp, ul.blp' ).hide();
			$( 'div.blp, ul.blp' ).remove();
			$( 'div.alp' ).show();
		} else {
			$( 'div.alp, ul.alp, li.alp' ).remove();
		}

		/* WAP - Bottom menu block -> Start */
			if( $( '.menu_bottom_block' ).length ) {
				if( mcpro == '1' ) {
					$( '.menu_bottom_block .bottom_be_a_pro a' ).attr({
						href: 'https://www.moneycontrol.com/pro-top-stories',
						title: 'Pro'
					});
				}
			}
		/* End <- WAP - Bottom menu block */

		/* My Watchlist link -> Start */
			let def_view = readCookie( 'DEF_VIEW' );

			if( def_view != '' && def_view != undefined ) {
				let my_watchlist_link = 'https://www.moneycontrol.com/watchlist';

				if( def_view == '4' ) {
					if( $( '.my_watchlist_link' ).length ) { $( '.my_watchlist_link' ).attr( 'href', my_watchlist_link ); }
				}
				$( '.verified_text' ).attr( 'src', my_watchlist_link );
			}
		/* End -> My Watchlist link */

		/* Header Avatar Icon -> Start */
			if( $( '.user_icon' ).length || $( '.propic' ).length ) {
				/* For SuperPRO User */
				if( mcproplus == '1' ) {
					$( '.user_icon, .propic' ).html( '<svg class="gold_user_icon" width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="https://www.w3.org/2000/svg"><circle cx="8.75" cy="8.75" r="8" fill="url(#paint0_linear_618_650)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M6.81426 7.34099C6.67771 7.74424 6.69244 8.16235 6.80347 8.68527C6.82923 8.8066 6.79137 8.93269 6.70304 9.01976C6.63261 9.08919 6.59594 9.13021 6.57384 9.16533C6.55736 9.19153 6.55348 9.20737 6.55348 9.22767C6.55348 9.23381 6.55333 9.23995 6.55302 9.24609C6.5323 9.65457 6.60471 9.8808 6.81684 10.058C6.87977 10.1105 6.92309 10.1828 6.93978 10.2631C7.04791 10.7832 7.34188 11.5117 7.60589 11.9925C7.61829 12.0151 7.62825 12.0389 7.63561 12.0636C7.66529 12.1631 7.66562 12.2637 7.6603 12.3396C7.65461 12.4207 7.64009 12.5029 7.62214 12.5783C7.61547 12.6063 7.60798 12.6348 7.59974 12.6634C7.84098 12.8897 8.22474 13.1136 8.7506 13.1136C9.28898 13.1136 9.67841 12.8789 9.91845 12.6472C9.90454 12.6069 9.8915 12.5654 9.87994 12.5238C9.85981 12.4514 9.84194 12.3709 9.83293 12.2903C9.82446 12.2145 9.82073 12.1132 9.84736 12.0111C9.85515 11.9812 9.8667 11.9525 9.88174 11.9256C10.1356 11.471 10.3283 10.7982 10.4434 10.2446C10.4657 10.1374 10.535 10.046 10.6322 9.99571C10.7883 9.91481 10.8903 9.69242 10.8677 9.25089L10.8673 9.24086C10.8648 9.13399 10.8225 9.03749 10.7501 8.96844C10.6613 8.88375 10.6212 8.76002 10.6435 8.63936C10.6465 8.6233 10.6489 8.60595 10.6526 8.57922L10.653 8.57668L10.653 8.57667L10.653 8.57659C10.6561 8.55381 10.6603 8.52333 10.6661 8.49146L10.6727 8.44942C10.6843 8.37553 10.6984 8.28577 10.7188 8.18458C10.7733 7.87591 10.7863 7.63166 10.7502 7.41379C10.7158 7.206 10.6337 7.00367 10.4699 6.78217C10.2199 6.5233 9.985 6.37474 9.73617 6.29283C9.63583 6.2598 9.52908 6.23624 9.413 6.22181C9.20097 6.47754 8.67628 6.79509 8.03019 7.03918L7.96289 7.06368C7.53217 7.22044 7.12668 7.31494 6.81426 7.34099ZM9.44946 5.49399C9.62609 5.51251 9.79702 5.5472 9.96357 5.60202C10.3523 5.73 10.69 5.95858 11.0112 6.29582C11.0208 6.3059 11.0298 6.31652 11.0382 6.32763C11.2742 6.64045 11.4115 6.95557 11.4677 7.29501C11.5229 7.62853 11.4963 7.96548 11.4342 8.31582L11.4325 8.32462C11.4151 8.41041 11.4036 8.48329 11.392 8.55745L11.3859 8.59595C11.5172 8.77868 11.588 8.99603 11.5943 9.21837C11.6155 9.64484 11.5546 10.2167 11.123 10.5432C11.0053 11.0692 10.8177 11.7113 10.5556 12.2085L10.5557 12.2095C10.5592 12.2404 10.5674 12.2813 10.5806 12.329C10.588 12.3555 10.5962 12.3817 10.6048 12.4068C11.4898 12.5637 12.3122 13.0178 12.9768 13.5473L12.5236 14.1161C11.9175 13.6332 11.2027 13.25 10.4714 13.1218C10.1186 13.4833 9.54513 13.8409 8.7506 13.8409C8.00389 13.8409 7.45246 13.5251 7.0959 13.1869C6.33448 13.3169 5.58184 13.6556 4.97324 14.1281L4.52721 13.5537C5.20537 13.0271 6.03776 12.6444 6.89431 12.4842C6.90148 12.461 6.90842 12.436 6.91465 12.4098C6.926 12.3621 6.93259 12.3204 6.93481 12.2887L6.93526 12.2813C6.67309 11.7899 6.3893 11.0946 6.25402 10.5285C5.87745 10.1569 5.80328 9.69248 5.82627 9.21745C5.82924 8.9656 5.94156 8.78068 6.05496 8.64678C5.95659 8.09427 5.95592 7.58326 6.13773 7.07187L4.97004 5.26436L4.96923 5.26213C4.95532 5.26978 4.94079 5.27625 4.9258 5.28147C4.87229 5.30029 4.81559 5.30838 4.75895 5.30527C4.70231 5.30216 4.64684 5.28791 4.59571 5.26335C4.54458 5.23878 4.49879 5.20438 4.46096 5.16211C4.42314 5.11984 4.39402 5.07052 4.37527 5.01698C4.3551 4.96395 4.34562 4.90746 4.34737 4.85075C4.34913 4.79403 4.36209 4.73823 4.3855 4.68655C4.40891 4.63487 4.44232 4.58833 4.48379 4.54961C4.52526 4.51089 4.57398 4.48076 4.62715 4.46095C4.68058 4.44148 4.73736 4.43289 4.79416 4.43568C4.85095 4.43846 4.90662 4.45257 4.95789 4.47717C5.00916 4.50176 5.055 4.53636 5.09271 4.57891C5.13043 4.62147 5.15926 4.67113 5.17752 4.72499C5.19861 4.78252 5.20753 4.8438 5.20373 4.90496C5.19993 4.96612 5.18347 5.02582 5.15542 5.08029C5.16429 5.08761 5.17365 5.09432 5.18342 5.10038C6.39534 5.99079 6.7873 4.42173 6.73024 3.86003C6.63722 3.86384 6.54537 3.83822 6.46776 3.78682C6.39015 3.73541 6.33072 3.66084 6.29794 3.57371C6.25849 3.46647 6.26277 3.34803 6.30987 3.24393C6.35696 3.13982 6.44308 3.0584 6.54966 3.01722C6.60313 2.99775 6.65996 2.98916 6.71679 2.99196C6.77363 2.99476 6.82933 3.0089 6.88062 3.03354C6.93192 3.05818 6.97777 3.09283 7.01547 3.13545C7.05318 3.17807 7.08199 3.2278 7.1002 3.28171C7.13028 3.36285 7.13553 3.45111 7.11528 3.53525C7.09502 3.61939 7.05018 3.69559 6.98647 3.75415C7.29242 4.21062 8.58824 5.1568 8.9517 3.70361C8.8934 3.68047 8.84067 3.64525 8.79697 3.60025C8.75328 3.55525 8.71961 3.50151 8.69819 3.44256C8.65947 3.33617 8.6646 3.21876 8.71245 3.11616C8.76029 3.01355 8.84694 2.93415 8.95332 2.89543C9.05971 2.85671 9.17712 2.86184 9.27972 2.90968C9.38233 2.95753 9.46173 3.04418 9.50045 3.15056C9.52069 3.20361 9.53023 3.26014 9.52852 3.31689C9.52681 3.37364 9.51388 3.4295 9.49048 3.48123C9.46708 3.53296 9.43367 3.57955 9.39218 3.6183C9.35069 3.65706 9.30193 3.68722 9.24873 3.70705L9.22689 3.715L9.44946 5.49399Z" fill="#32270A"/><defs><linearGradient id="paint0_linear_618_650" x1="-0.674" y1="-0.00200001" x2="17.694" y2="17.502" gradientUnits="userSpaceOnUse"><stop stop-color="#B48812"/><stop offset="0.128" stop-color="#EDD8A1"/><stop offset="0.291" stop-color="#C1992F"/><stop offset="0.498" stop-color="#EACB79"/><stop offset="0.695" stop-color="#AD8310"/><stop offset="0.867" stop-color="#DDB444"/><stop offset="1" stop-color="#916C06"/></linearGradient></defs></svg>' );

				/* For Pro User */
				} else if( mcpro == '1' ) {
					$( '.user_icon, .propic' ).html( '<svg class="green_user_icon" xmlns="https://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><g transform="translate(21769 4933)"><circle id="Ellipse_745_copy_2" data-name="Ellipse 745 copy 2" cx="8" cy="8" r="8" transform="translate(-21769 -4933)" fill="#66a650"/><path id="Union_140" data-name="Union 140" d="M0,10.581a4.848,4.848,0,0,1,2.3-.989.6.6,0,0,0,.057-.465,5.781,5.781,0,0,1-.578-1.594,1.784,1.784,0,0,1-.426-1.25.756.756,0,0,1,.219-.517,3.354,3.354,0,0,1,.161-1.817L.675,2.317v0a.416.416,0,0,1-.042.02A.418.418,0,0,1,.1,2.077.411.411,0,1,1,.872,1.8a.437.437,0,0,1-.02.342.081.081,0,0,0,.026.019c1.166.858,1.546-.653,1.493-1.195A.426.426,0,0,1,1.953.687.421.421,0,0,1,2.195.15a.416.416,0,0,1,.53.256.424.424,0,0,1-.109.456c.3.439,1.546,1.351,1.894-.05a.429.429,0,0,1-.243-.25A.412.412,0,1,1,5.041.279.415.415,0,0,1,4.8.816L4.776.823,5.012,2.7a2.252,2.252,0,0,1,1.321.75,2.414,2.414,0,0,1,.439,1.861c-.02.117-.036.209-.048.3-.01.05-.016.1-.024.151a.762.762,0,0,1,.224.522A1.805,1.805,0,0,1,6.5,7.529a5.786,5.786,0,0,1-.58,1.592.674.674,0,0,0,.056.472,4.61,4.61,0,0,1,2.331.989l-.45.52A3.9,3.9,0,0,0,5.9,10.274a2.26,2.26,0,0,1-1.754.816,2.287,2.287,0,0,1-1.764-.816,4.134,4.134,0,0,0-1.935.833ZM2.271,5.792a.344.344,0,0,1-.088.329l-.046.046a.453.453,0,0,0-.105.118c0,.34.1.691.221.75a.351.351,0,0,1,.19.291,4.8,4.8,0,0,0,.532,1.511A.317.317,0,0,1,3,8.9a1.325,1.325,0,0,1-.075.969,1.6,1.6,0,0,0,1.216.533,1.579,1.579,0,0,0,1.2-.537,1.4,1.4,0,0,1-.081-.952.434.434,0,0,1,.029-.077,4.748,4.748,0,0,0,.537-1.511.335.335,0,0,1,.179-.285,1.038,1.038,0,0,0,.228-.759.533.533,0,0,0-.1-.116l-.048-.046a.345.345,0,0,1-.092-.3c.021-.121.037-.215.052-.311s.031-.193.053-.32a1.757,1.757,0,0,0-.3-1.3,1.61,1.61,0,0,0-.961-.517,4.152,4.152,0,0,1-1.214.664c-.022.009-.044.015-.063.024a4.12,4.12,0,0,1-1.241.275A2.931,2.931,0,0,0,2.271,5.792Z" transform="translate(-21764.885 -4930.811)" fill="#fff" stroke="rgba(0,0,0,0)" stroke-miterlimit="10" stroke-width="1"/></g></svg>' );
				} else {
					/* For Log-in User */
					$( '.user_icon, .propic' ).html( '<svg class="blue_user_icon" xmlns="https://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><g transform="translate(21899 4933)"><circle id="Ellipse_745_copy_2" data-name="Ellipse 745 copy 2" cx="8" cy="8" r="8" transform="translate(-21899 -4933)" fill="#0065a1"/><path id="Shape_37_copy_2" data-name="Shape 37 copy 2" d="M0,7.966a4.841,4.841,0,0,1,2.3-.99.6.6,0,0,0,.057-.465,5.809,5.809,0,0,1-.58-1.6,1.783,1.783,0,0,1-.427-1.248.755.755,0,0,1,.22-.518A3.007,3.007,0,0,1,2,.877,2.563,2.563,0,0,1,4.15,0,2.674,2.674,0,0,1,6.332.834,2.421,2.421,0,0,1,6.772,2.7c-.021.116-.035.209-.05.3-.008.05-.016.1-.024.151a.759.759,0,0,1,.224.522A1.792,1.792,0,0,1,6.5,4.912a5.743,5.743,0,0,1-.579,1.593.673.673,0,0,0,.055.469A4.619,4.619,0,0,1,8.3,7.965l-.448.519A3.93,3.93,0,0,0,5.9,7.657a2.254,2.254,0,0,1-1.753.817,2.28,2.28,0,0,1-1.763-.815,4.138,4.138,0,0,0-1.937.832Zm4.142-.178a1.581,1.581,0,0,0,1.2-.538A1.4,1.4,0,0,1,5.262,6.3a.356.356,0,0,1,.031-.078A4.743,4.743,0,0,0,5.828,4.71a.342.342,0,0,1,.179-.285,1.025,1.025,0,0,0,.23-.757.526.526,0,0,0-.1-.118L6.086,3.5a.343.343,0,0,1-.094-.3c.023-.122.037-.215.053-.312s.03-.192.053-.321a1.745,1.745,0,0,0-.3-1.3A2.043,2.043,0,0,0,4.15.686,1.926,1.926,0,0,0,2.538,1.3a2.528,2.528,0,0,0-.266,1.881.342.342,0,0,1-.088.328l-.046.045a.494.494,0,0,0-.1.12c0,.339.1.691.221.75a.343.343,0,0,1,.188.29,4.765,4.765,0,0,0,.534,1.511A.349.349,0,0,1,3,6.286a1.316,1.316,0,0,1-.075.968A1.6,1.6,0,0,0,4.142,7.788Z" transform="translate(-21895.271 -4929.345)" fill="#fff"/></g></svg>' );
				}
			}
		/* End <- Header Avatar Icon */

	} else {

		/* Header Avatar Icon -> Start */
			if( $( '.user_icon' ).length || $( '.propic' ).length ) {
				/* For Normal User */
				$( '.user_icon, .propic' ).html( '<svg class="grey_user_icon" xmlns="https://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><g transform="translate(21964 4933)"><circle id="Ellipse_745_copy_2" data-name="Ellipse 745 copy 2" cx="8" cy="8" r="8" transform="translate(-21964 -4933)" fill="#535866"/><path id="Shape_37_copy_2" data-name="Shape 37 copy 2" d="M0,7.966a4.841,4.841,0,0,1,2.3-.99.6.6,0,0,0,.057-.465,5.809,5.809,0,0,1-.58-1.6,1.783,1.783,0,0,1-.427-1.248.755.755,0,0,1,.22-.518A3.007,3.007,0,0,1,2,.877,2.563,2.563,0,0,1,4.15,0,2.674,2.674,0,0,1,6.332.834,2.421,2.421,0,0,1,6.772,2.7c-.021.116-.035.209-.05.3-.008.05-.016.1-.024.151a.759.759,0,0,1,.224.522A1.792,1.792,0,0,1,6.5,4.912a5.743,5.743,0,0,1-.579,1.593.673.673,0,0,0,.055.469A4.619,4.619,0,0,1,8.3,7.965l-.448.519A3.93,3.93,0,0,0,5.9,7.657a2.254,2.254,0,0,1-1.753.817,2.28,2.28,0,0,1-1.763-.815,4.138,4.138,0,0,0-1.937.832Zm4.142-.178a1.581,1.581,0,0,0,1.2-.538A1.4,1.4,0,0,1,5.262,6.3a.356.356,0,0,1,.031-.078A4.743,4.743,0,0,0,5.828,4.71a.342.342,0,0,1,.179-.285,1.025,1.025,0,0,0,.23-.757.526.526,0,0,0-.1-.118L6.086,3.5a.343.343,0,0,1-.094-.3c.023-.122.037-.215.053-.312s.03-.192.053-.321a1.745,1.745,0,0,0-.3-1.3A2.043,2.043,0,0,0,4.15.686,1.926,1.926,0,0,0,2.538,1.3a2.528,2.528,0,0,0-.266,1.881.342.342,0,0,1-.088.328l-.046.045a.494.494,0,0,0-.1.12c0,.339.1.691.221.75a.343.343,0,0,1,.188.29,4.765,4.765,0,0,0,.534,1.511A.349.349,0,0,1,3,6.286a1.316,1.316,0,0,1-.075.968A1.6,1.6,0,0,0,4.142,7.788Z" transform="translate(-21960.271 -4929.345)" fill="#fff"/></g></svg>' );
			}
		/* End <- Header Avatar Icon */

		$( 'div.alp, ul.alp, li.alp' ).remove();
		$( '.mc_logo_be_a_pro' ).show();
	}
}

function convertStringToCamelCase( str ) {
	str = str.toLowerCase();	/* Lower cases the string */
	/* str = str.replace(/[-_]+/g, ' ');	/* Replaces any - or _ characters with a space */
	/* str = str.replace(/[^\w\s]/g, '');	/* Removes any non alphanumeric characters */
	str = ' ' + str + ' ';

	return str.split(' ').map(function( item, index ) {
		return index !== 0 
			? item.charAt(0).toUpperCase() + item.substr(1) 
			: item.charAt(0).toLowerCase() + item.substr(1);
	}).join(' ');
}

function get_current_date() {
	var d = new Date();
	var month = d.getMonth()+1;
	var date = d.getDate();

	if( month <= 9 ) {
		month = '0' + month;
	}
	if( date <= 9 ) {
		date = '0' + date;
	}
	return d.getFullYear() + '' + month + '' + date;
}

function get_mobile_operating_system() {
	var userAgent = navigator.userAgent || navigator.vendor || window.opera;
	if( /windows phone/i.test( userAgent ) ) {
		return 'windows';
	}
	if( /android/i.test( userAgent ) ) {
		return 'android';
	}
	if( /iPad|iPhone|iPod/.test( userAgent ) && !window.MSStream ) {
		return 'ios';
	}
	return 'unknown';
}

function generate_open_app_button_link() {

	var page_id_list = [ 'news_article_page', 'mc_pricechart_homepage_new', 'mc_market_homepage', 'indian_indices', 'global_market', 'mc_mf_homepage', 'top_performing_funds_index', 'mc_calendar', 'mc_bigshark' ];
	var page_url_list = [ 'https://www.moneycontrol.com/cryptocurrency/' ];

	var open_app_link = 'https://wz7ux.app.goo.gl/?link=https://www.moneycontrol.com/&utm_source=MC_OpeninApp&utm_medium=MC_WAP&utm_campaign=OpeninApp_Button&apn=com.divum.MoneyControl&ibi=com.moneycontrol.mc&isi=408654600';
	var page_url = window.location.href;
	var page_id = document.getElementById( 'page_id' ).value;

	if( page_url != '' ) {
		page_url = page_url.replace( '?classic=true', '' );
	}

	if( page_id != '' ) {
		if( page_id_list.length > 0 && page_id_list.includes( page_id ) ) {
			open_app_link = 'https://wz7ux.app.goo.gl/?link=' + page_url + '&utm_source=MC_OpeninApp&utm_medium=MC_WAP&utm_campaign=OpeninApp_Button&apn=com.divum.MoneyControl&ibi=com.moneycontrol.mc&isi=408654600';
		}
	}

	if( page_url_list.length > 0 && page_url_list.includes( page_url ) ) {
		open_app_link = 'https://wz7ux.app.goo.gl/?link=' + page_url + '&utm_source=MC_OpeninApp&utm_medium=MC_WAP&utm_campaign=OpeninApp_Button&apn=com.divum.MoneyControl&ibi=com.moneycontrol.mc&isi=408654600';
	}

	if( page_url == 'https://www.moneycontrol.com/portfolio-management/portfolio-investment-dashboard' ) {
		open_app_link = 'https://wz7ux.app.goo.gl/?link=https://www.moneycontrol.com/user-portfolio/&utm_source=MC_OpeninApp&utm_medium=MC_WAP&utm_campaign=OpeninApp_Button&apn=com.divum.MoneyControl&ibi=com.moneycontrol.mc&isi=408654600';
	}

	if( page_url == 'https://www.moneycontrol.com/portfolio-management/portfolio-investment-dashboard/stock/watchlist' ) {
		open_app_link = 'https://wz7ux.app.goo.gl/?link=https://www.moneycontrol.com/user-watchlist/&utm_source=MC_OpeninApp&utm_medium=MC_WAP&utm_campaign=OpeninApp_Button&apn=com.divum.MoneyControl&ibi=com.moneycontrol.mc&isi=408654600';
	}

	/* For Header Open App Strip */
	document.getElementById( 'header_open_app_button' ).setAttribute( 'href', open_app_link );

	/* For Sticky Open App Button */
	document.getElementById( 'sticky_open_app_button' ).setAttribute( 'href', open_app_link );

}

function checkForMCApps() {
	navigator.getInstalledRelatedApps().then((relatedApps) => {
		var installed_apps = relatedApps.length;
		if( installed_apps > 0 ) {

			$( '#get_open_app_result #is_mc_app_installed' ).html( 'MC APP is installed = true' );

			if( is_mc_app_strip_activated == true ) {
				$( '.header_open_app_icon' ).show();
				$( '#get_open_app_result #final_output' ).html( 'Displays Open App Button' );
			}

			if( is_mc_app_sticky_buttons_activated == true ) {
				$( '.open_app_sticky_btn' ).show();
				$( '#get_open_app_result #final_output' ).html( 'Displays Open App Sticky Button' );
			}

		} else {

			$( '#get_open_app_result #is_mc_app_installed' ).html( 'MC APP is installed = false' );

			if( is_mc_app_strip_activated == true ) {
				$( '.responsive_true' ).addClass( 'getapp_mobheader' );
				$( '#fixedheader' ).addClass( 'getapp_strip' );
				$( '.header_get_app_strip' ).show();
				$( '#get_open_app_result #final_output' ).html( 'Displays Get App Strip' );
			}

			if( is_mc_app_sticky_buttons_activated == true ) {
				$( '.get_app_sticky_btn' ).show();
				$( '#get_open_app_result #final_output' ).html( 'Displays Get App Sticky Button' );
			}
		}
	});
}

function getUrlParameter(para_name){
	var sPageURL = decodeURIComponent(window.location.search.substring(1)),
	sURLVariables = sPageURL.split('&'),
	sParameterName,
	i;
	
	for (i = 0; i < sURLVariables.length; i++) {
		sParameterName = sURLVariables[i].split('=');
		
		if(sParameterName[0] === para_name){
			return sParameterName[1] === undefined ? true : sParameterName[1];
		}
    }
};

function go_on_top(){
	$("html, body").animate({ scrollTop: 0 }, 600);
	return false;
}

function headerTopPopups(){
	//$('ul.submenus, div.appblock, div.subscriptionblock, div.specialsblock, .registerblock, .signinblock, .myaccpop, div#autosugg_mc1').hide();
	$('ul.submenus, div.appblock, div.subscriptionblock, div.specialsblock, div#autosugg_mc1').hide();
	
	$('.signinblock').parent('div.dropdown').removeClass('open');
	$('.registerblock').parent('div.dropdown').removeClass('open');
	$('.myaccpop').parent('div.dropdown').removeClass('open');
	
	if($('.ic-search').length > 0){
		$('.ic-search').removeClass("icon-close");
	}
}

function suggestboxdd(Otext, frmName){
	var form_name = '#form_topsearch';
	frmName = $.trim(frmName);
	
	if(frmName == 'maintop'){
		var form_name = '#form_topsearch';
	}else if(frmName == 'mobile_top'){
		var form_name = '#form_mobile_topsearch';
	}

	/* Added code for GA Event -> Start */
		if( Otext != '' ) {
			var div_id = 'tab' + Otext;
			var option_text = $.trim( $( '#' + div_id ).find('a').text() );
			if( $(window).width() <= 767 ) {
				GAEventTracker( 'SEARCHUSAGE', 'WAP_CATEGORY', option_text.toUpperCase() );
			} else {
				GAEventTracker( 'SEARCHUSAGE', 'CATEGORY', option_text.toUpperCase() );
			}
		}
	/* End <- Added code for GA Event */

	// For Videos
	if( Otext == 7 ) {
		// $( "#form_topsearch" ).attr( 'action', "https://www.moneycontrol.com/tv/" );
	}

	var dd_val = Otext;
	$(form_name+' #ul_srchCat_DDL li').removeClass('active');
	//$(this).addClass('active');
	$(form_name+" #tab"+dd_val).addClass('active');
	$("#form_topsearch #topsearch_type, #form_mobile_topsearch #topsearch_type").val(dd_val);
	
		getAutosuggesionHeader(form_name);
	
}


function tophover(){
	$('.stickymenu .activelink').hover(function(){
		$(this).find('.stickysub').show();
	},function(){
		$(this).find('.stickysub').hide();
	});
}

/* Added code for GA Event -> Start */
	function track_search_ga_event() {
		var formName = '#form_topsearch';
		var selected_option_id = $.trim( $( formName + " #topsearch_type" ).val() );
		var div_id = 'tab' + selected_option_id;
		var option_text = $.trim( $( '#' + div_id ).find('a').text() );

		if( $(window).width() <= 767 ) {
			GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'RESULTCLICK' ); 
			GAEventTracker( 'SEARCHUSAGE', 'WAP_RESULTCLICK', option_text.toUpperCase() );
		} else {
			GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'RESULTCLICK' ); 
			GAEventTracker( 'SEARCHUSAGE', 'RESULTCLICK', option_text.toUpperCase() );
		}
	}
/* End <- Added code for GA Event */

function getSearchKey( event ) {
	if(!event) return;
	var regex = new RegExp("^[a-zA-Z0-9]+$");
    var key = String.fromCharCode(!(event.charCode) ? event.which : event.charCode);

    if (!regex.test(key)) {
       getAutosuggesionHeader( '#form_topsearch', event );
	}
	
	 getAutosuggesionHeader( '#form_topsearch', event, key );
	//func_call( '#form_topsearch', event, key );
}
function debounce(func, wait, immediate) {
	var timeout;
	return function() {
		var context = this, args = arguments;
		var later = function() {
			timeout = null;
			if (!immediate) func.apply(context, args);
		};
		var callNow = immediate && !timeout;
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
		if (callNow) func.apply(context, args);
	};
};
var func_call = debounce(function(a,b,c) {
	getAutosuggesionHeader( a,b,c );
}, 500);

function getAutosuggesionHeader( formName, event, key ) {
	if($.trim(formName) == ''){
		formName = '#form_topsearch';
	}

	var serch_typ_url = "";
    var serch_txt =  $.trim( $( formName + " #search_str" ).val() );

    var serch_typ = $.trim($(formName+" #topsearch_type").val());
	//  serch_typ =1;
	if(serch_typ == 2 || serch_typ == "2"){
		serch_typ_url = "https://www.moneycontrol.com/mf/mf_info/mfsearch.php";
	}else if(serch_typ == 5 || serch_typ == "5"){
		serch_typ_url = "https://www.moneycontrol.com/commodity/commodity-search/";
	}else{
		serch_typ_url = "https://www.moneycontrol.com/stocks/cptmarket/compsearchnew.php";
	}
	
	var div_cls_serach = ' scrollBar ';
	
	if(formName == '#form_mobile_topsearch'){
		div_cls_serach = '';
	}

	/* Trending on MC -> Start */
		/* var mc_trend_cookie = readCookie( "mc_trend" ); */
		if( serch_txt === '' ) {
			/*
			if( mc_trend_cookie ) {
				GAEventTracker( 'SEARCHUSAGE', 'MCTRENDS', 'VISIBLE' );
				$( '.trend_searchbx' ).show();
			}
			*/
			if( $(window).width() <= 767 ) {
				GAEventTracker( 'SEARCHUSAGE', 'MCTRENDS', 'WAP_VISIBLE' );
			} else {
				GAEventTracker( 'SEARCHUSAGE', 'MCTRENDS', 'VISIBLE' );
			}
			$( '.trend_searchbx' ).show();
		} else {
			$( '.trend_searchbx' ).hide();
		}
	/* End <- Trending on MC */

	/* Added code for GA Event -> Start */
		if( $(window).width() <= 767 ) {
			if( serch_txt.length == 1 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', '1LETTER' );
			} else if( serch_txt.length == 2 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'AFTER2LETTER' );
			} else if( serch_txt.length == 3 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'AFTER3LETTER' );
			} else if( serch_txt.length == 4 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'AFTER4LETTER' );
			} else if( serch_txt.length == 5 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'AFTER5LETTER' );
			} else if( serch_txt.length == 6 ) {
					GAEventTracker( 'SEARCHUSAGE', 'WAP_NO_OF_USERS', 'AFTER6LETTER' );
			}
		} else {
			if( serch_txt.length == 1 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', '1LETTER' );
			} else if( serch_txt.length == 2 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'AFTER2LETTER' );
			} else if( serch_txt.length == 3 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'AFTER3LETTER' );
			} else if( serch_txt.length == 4 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'AFTER4LETTER' );
			} else if( serch_txt.length == 5 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'AFTER5LETTER' );
			} else if( serch_txt.length == 6 ) {
					GAEventTracker( 'SEARCHUSAGE', 'NO_OF_USERS', 'AFTER6LETTER' );
			}
		}
	/* End <- Added code for GA Event */

	if( ( 
			( serch_typ == 1 || serch_typ == 2 || serch_typ == 5 || serch_typ == 9 || serch_typ == 11 || serch_typ == 12 ) && serch_txt.length >= 1 ) ||
			( ( serch_typ == 3 || serch_typ == 6 || serch_typ == 7 || serch_typ == 10 || serch_typ == 13 ) && serch_txt.length >= 3 )
		) {

		serch_txt = encodeURIComponent(serch_txt); 

		var main_para = '';
		if( serch_typ == 2 ) {	/* MF Search */
			main_para = '&main=true';
		}

		var wap_para = '';
		if( $(window).width() <= 767 && JQ_IS_NEWS_SECTION === 1 ) { wap_para = "&classic=true"; }

		var main_serch_url = "https://www.moneycontrol.com/mccode/common/autosuggestion_solr.php";

		/* if( serch_typ == 13 ) { main_serch_url = "https://www.moneycontrol.com/mccode/common/autosuggestion_news.php"; } */

		$.ajax({
			url:main_serch_url+"?classic=true&query="+serch_txt+"&type="+serch_typ+"&format=json"+main_para+wap_para,
			
            jsonpCallback:"suggest1",
            cache:true,
            type:"GET",
            dataType:"jsonp",
            success:function( str ) {
                var i = ""; var s = 0; var o = "";

                $.each(str, function( k, v ) {
					i += "<li><a href='javascript:void(0);' title='" + v.name + "' onClick=\"track_search_ga_event(); window.location = '" + v.link_src + "' ;\">" + v.pdt_dis_nm + "</a></li>";
                    s++;
                });

                if( s > 9 && (serch_typ == 2 || serch_typ == 1 || serch_typ == 5 || serch_typ == 9)){
                    var u = serch_typ_url+"?search_str="+serch_txt+"&topsearch_type="+serch_typ;
                    if(serch_typ == 5){ u = serch_typ_url+serch_txt+".html"; }
					o = '<li><a href="'+u+'"><span>More »</span></a></li>';
				}
				
				var suggestbox_html = ''+
										'<ul class="suglist scrollBar">'
										  +i
										'</ul>'+
										'<div class="brdtp CTR PT5">'+
										'</div>'+
									  '';
				$(formName+" #autosuggestlist").html(suggestbox_html);

				/* WAP - Change View All Link */
				if( serch_typ == 11 ) {
					if( $( '.top_asugscrl' ).length > 0 ) {
						$( '.top_asugscrl .view_all_element a' ).attr( 'href', 'https://www.moneycontrol.com/crypto-exchanges' );
					}
				} else {
					if( $( '.top_asugscrl' ).length > 0 ) {
						$( '.top_asugscrl .view_all_element a' ).attr( 'href', 'https://www.moneycontrol.com/news/tags/mf-experts.html' );
					}
				}

				headerTopPopups();
				$(formName+" #autosugg_mc1").show();

				if(formName == "#form_mobile_topsearch"){
					$('.ic-search').addClass('icon-close')
				}
				
				//$('.scrollBar').jScrollPane({autoReinitialise: true});
			}
		})
    }else{
		if((serch_typ == 4) && serch_txt.length >= 3){
			window.location = 'https://mmb.moneycontrol.com/search/'+encodeURIComponent($.trim(serch_txt))+'/All/';
			return false;
		}else if((serch_typ == 7 || serch_typ == 8) && serch_txt.length >= 3){

			// For Videos
			if( serch_typ == 7 ) {
				$( '#form_topsearch #search_data' ).remove();
				$( '#form_topsearch #cid' ).remove();
				$( '#form_topsearch #mbsearch_str' ).remove();
				$( '#form_topsearch #topsearch_type' ).remove();
			}

			$(formName+'').submit();
			return false;
		}else{
			var suggestbox_html =''+
									'<ul class="suglist scrollBar">'+
									'</ul>'+
									'<div class="brdtp CTR PT5">'+
									'</div>'+
								  '';
			$(formName+" #autosuggestlist").html(suggestbox_html);
			$(formName+" #autosugg_mc1").hide();
			//$('.scrollBar').jScrollPane({autoReinitialise: true});
		}
	}
}

function addBodyClickEvt(element){
	$(document).unbind('click');	
	$(document).bind('click', function(event){
		var $target = $(event.target);
		if(!$target.parents().is(element) && !$target.is(element)){
			$(element).hide();
			$(document).unbind('click');
		}
	});
}

function submit_search_txt(formName){
	if($.trim(formName) == ''){
		formName = '#form_topsearch';
	}
	
    var e = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var t = $.trim($(formName+" #search_str").val());
    var n = $.trim($(formName+" #cid").val());
	var r = $.trim($(formName+" #topsearch_type").val());
	var i = "";
	
    if(t == ""){
        alert("Search string cannot be blank!!!");
        $(formName+" #search_str").focus();
        return false
	}
    if(t.length < 1){
        alert("Please enter minimum one characters for search");
        $(formName+" #search_str").focus();
        return false
	}
	if(r == 3 && t.length < 3){
		alert('Please enter minimum three characters for news search');
		$(formName+" #search_str").focus();
		return false;
	}
	if(r == 7 && t.length < 3){
		alert('Please enter minimum three characters for videos search');
		$(formName+" #search_str").focus();
		return false;
	}
	if(r == 10 && t.length < 3){
		alert('Please enter minimum three characters for glossary search');
		$(formName+" #search_str").focus();
		return false;
	}
    
    if(r == 1){
		i = "Price";
	}else if(r == 2){
		i = "MFs";
	}else if(r == 3){
		i = "News";
	}else if(r == 4){
		i = "Keyword";
	}else if(r == 5){
		i = "Commodities";
    }else if(r == 6){
		i = "Notices";
    }else if(r == 7){
		i = "Videos";
    }else if(r == 8){
		i = "All";
    }else if(r == 9){
		i = "Futures";
	}else if (r == 10){
		i= "Glossary";
	}
	
    var s = t;

    if(i == "News"){
        $(formName+" #search_data").val(s);
		$(formName+" #cid").val("News");
		$(formName+"").attr('action', "https://www.moneycontrol.com/mccode/news/searchresult.php?str="+s);
	}else if(i == "Price"){
        var o = t;
        o = o.toUpperCase();
        if(t.length < 2){
            Char = o.charAt(0);
            if(e.indexOf(Char) != -1){ $(formName+"").attr('action', "https://www.moneycontrol.com/india/stockmarket/pricechartquote/"+Char); }
		}else{
            $(formName+"").attr('action', "https://www.moneycontrol.com/stocks/cptmarket/compsearchnew.php?fname=price&companyname="+t.replace(/&/,"%26"));
		}
	}else if(i == "MFs"){
		var o = t;
		o = o.toUpperCase();
		if(t.length < 2){
			Char = o.charAt(0);
			if(e.indexOf(Char) != -1){
				$(formName+"").attr('action', "https://www.moneycontrol.com/india/mutualfunds/mutualfundsinfo/snapshot/"+Char);
			}else{
				$(formName+"").attr('action', "https://www.moneycontrol.com/mf/mf_info/mfsearch.php?AMCname="+t);
			}
		}else{
			$(formName+"").attr('action', "https://www.moneycontrol.com/mf/mf_info/mfsearch.php?AMCname="+t);
		}
	}else if(i == "Topic"){
		$(formName+" #mbsearch_str").val(s);
		$(formName+"").attr('action', "https://www.moneycontrol.com/msgboard/viewmsg/find_topic.php");
	}else if(i == "Boarder"){
		$(formName+" #mbsearch_str").val(s);
		$(formName+"").attr('action', "https://www.moneycontrol.com/msgboard/viewmsg/find_boarders.php");
	}else if(i == "Stock"){
		$(formName+" #mbsearch_str").val(s);
		$(formName+"").attr('action', "https://www.moneycontrol.com/msgboard/viewmsg/find_topic_stock.php");
	}else if(i == "Keyword"){
		$(formName+" #mbsearch_str").val(s);
		$(formName+"").attr('action', "https://mmb.moneycontrol.com/india/messageboard/mmb_search_result.php?f_criteria=Keyword&f_Period=1&f_search="+t);
	}else if(i == "Commodities"){
		$(formName+"").attr('method', 'POST');
		$(formName+"").attr('action', "https://www.moneycontrol.com/commodity/commodity-search/"+s+".html");
	}else if(i == "Notices"){
		$(formName+"").attr('action', "https://www.moneycontrol.com/stocks/cptmarket/compsearchnew.php?notice_q=1&fname=price&companyname="+t.replace(/&/,"%26"));
	}else if(i == "Web"){
		$(formName+"").attr('action', "https://www.moneycontrol.com/mccode/news/searchresult_archive.php?domains=www.moneycontrol.com&q="+t+"&client=ca-money_test_js&forid=1&channel=7271894659&ie=ISO-8859-1&oe=ISO-8859-1&flav=0000&cof=GALT%3A%230066CC%3BGL%3A1%3BDIV%3A%23999999%3BVLC%3A336633%3BAH%3Acenter%3BBGC%3AFFFFFF%3BLBGC%3AFF9900%3BALC%3A0066CC%3BLC%3A0066CC%3BT%3A000000%3BGFNT%3A666666%3BGIMP%3A666666%3BFORID%3A11&hl=en&x=38&y=9");
	}else if(i == "Videos"){
		$(formName+"").attr('action', "https://www.moneycontrol.com/tv/?search_str="+t);
	}else if(i == "All"){
		$(formName+" #search_data").val(s);
		$(formName+"").attr('action', "https://www.moneycontrol.com/news/websearch.php?search_data="+s);
	}else if(i == "Futures"){
		$(formName+" #search_data").val(s);
		$(formName+"").attr('action', "https://www.moneycontrol.com/stocks/cptmarket/compsearchnew.php?companyname="+t.replace(/&/,"%26"));
	} else if (i == "Glossary"){
		// $(formName+" #search_data").val(s)
		$(formName+"").attr('action', "https://www.moneycontrol.com/glossary/");
	}
	
}

/* MC Login and Register code (START) */

function showLoginRegPopup(typ){
	$('.signinblock').parent('div.dropdown').removeClass('open');
	$('.registerblock').parent('div.dropdown').addClass('open');
	
	/*typ = $.trim(typ);
	headerTopPopups();
	
	if(typ == "login"){
		$('.registerblock').fadeOut();
		
		$('.signinblock').fadeIn(50, function(){
			addBodyClickEvt('.signinblock');
		});
	}else if(typ == "signup"){
		$('.signinblock').fadeOut();
		
		$('.registerblock').fadeIn(50, function(){
			addBodyClickEvt('.registerblock');
		});
	}else if(typ == "profile"){
		$('.signinblock, .registerblock').fadeOut();
		
		$('.myaccpop').fadeIn(50, function(){
			addBodyClickEvt('.myaccpop');
		});
	}*/
	return false;
}

function hideLoginRegPopup(){
	//$('.registerblock, .myaccpop, .signinblock').fadeOut();
	return false;
}

function signInMCUser(){
	var user_name = $.trim($('form#signin_mc_frm input#signuname').val());
	var user_pass = $.trim($('form#signin_mc_frm input#signpwd').val());	
    var err = 0;
	
    if(user_name == ""){
        $('form#signin_mc_frm input#signuname').focus();
		alert('Please enter username.');
		err++;
        return false;
	}
	
	if(user_pass == ""){
        $('form#signin_mc_frm input#signpwd').focus();
		alert('Please enter password.');
		err++;
        return false;
	}
	
	if(err == 0){
		var api_url = LOGIN_API+'?username='+user_name+'&password='+SHA1(user_pass)+'&format=json&sh=1';
		$.ajax({
			url : api_url,
			type : "POST",
			dataType : "jsonp",
			crossDomain : true,
			success : function(json_data) {
				var succ_sts = JSON.parse(json_data.succ);
				
				if(succ_sts == 1 || succ_sts == '1'){
					USERNMMC = readCookie("nnmc");
					var redirect_url = getUrlParameter('ref');
					
					if($.trim(AFTERLOGINCALLBACK) != ''){
						//hideLoginRegPopup();
						eval(AFTERLOGINCALLBACK);
					}else if($('form#login').length > 0 || $.trim(redirect_url) == 'http://www.moneycontrol.com/mcplus/portfolio/loginportfolio.php'){
						window.location = 'http://www.moneycontrol.com/bestportfolio/wealth-management-tool/investments';
						return false;
					}else{
						location.reload(true);
					}
				}else if(succ_sts == 0 || succ_sts == '0'){
					alert('Invalid user name or password.');
				}else{
					alert('Error..!!');
				}
			}
		});
    }
    return false
}

function suggest_mcuser_ids(){
    var e = $.trim($("#reg_mc_frm #registerName").val());
	
    if(e.length >= 4){
		$("#div_user_name_not_available ul.userlist").html('');
		var str_li = '';
        
		$.get(MC_URL+"/mccode/common/unameAutosuggest.php?q_f=suggest&uname="+e,function(e){
			if(e.length>0){
                var n=e.split(",");
                
				for(var r = 0; r <= n.length-1; r++){
                    if(r == 6){ break; }
					
					if($.trim(n[r]) != ""){
						//str_li += '<div class="sugginp"><input name="suggrad" onclick="$(\'#registerName\').val($(this).val());$(\'#errDIv\').html(\'\');" type="radio" value="'+n[r]+'"/><span style="word-wrap: break-word;">'+n[r]+"</span></div>"
						str_li += '<li><label><input name="rdo_btn_username" onclick="$(\'#reg_mc_frm #registerName\').val($(this).val()); $(\'#div_user_name_not_available\').hide();" type="radio" value="'+n[r]+'"> '+n[r]+'</label></li>';
					}
				}
				
				$("#div_user_name_not_available ul.userlist").html(str_li);
				$("#div_user_name_not_available").show();
			}else{
				$("#div_user_name_not_available ul.userlist").html('');
				$("#div_user_name_not_available").hide();
			}
        })
	}
}

function checkAvailableMCUserName(){
    var e = $.trim($("#reg_mc_frm #registerName").val());
	
    if(e.length >= 4){
		$.ajax({
			url : MC_URL+"mccode/common/unameAutosuggest.php?q_f=checkuserA&uname="+e+'&format=json',
			type : "GET",
			dataType : "jsonp",
			crossDomain : true,
			success : function(json_data) {
				var succ_sts = $.trim(json_data.msg);
				
				if(succ_sts.length > 0){
					if(succ_sts != "Yes"){
						//alert("Username not available.");
						suggest_mcuser_ids();
					}else{
						$("div#div_user_name_available").show();
						setTimeout(function(){ $("div#div_user_name_available").hide(); }, 2000);
					}
				}
			}
		});
	}else{
		if(e.length > 0){
			alert("Username should be atleast 4 characters.");
			return false
        }
    }
}

function registration_MCUser() {
	var e = $.trim($("#reg_mc_frm #registerName").val());
	var t = $.trim($("#reg_mc_frm #registerPasword").val());
	var n = $.trim($("#reg_mc_frm #registerConfPasword").val());
	var r = $.trim($("#reg_mc_frm #registerEmail").val());
	var i = 0;

	if(e=="" || e=="Username"){
		alert("Please enter username.");
		i=1;
		$("#reg_mc_frm #registerName").focus();
		return false
	}
	
	if(e.length <= 3){
		alert("Username should be atleast 4 characters.");
		i=1;
		$("#reg_mc_frm #registerName").focus();
		return false
	}
	
	if(t == ""){
		alert("Please enter password.");
		i=1;
		$("#reg_mc_frm #registerPasword").focus();
		return false
	}
	
	if(t.length < 8){
		alert("Password should be 8 or more characters.");
	    i =1;
		$("#reg_mc_frm #registerPasword").focus();
	    return false;
	}
	
	var patternpw_numeric = new RegExp(/(?=.*\d)/);
	if(!patternpw_numeric.test(t)){
		alert("Password should contain atleast 1 number.");
		$("#reg_mc_frm #registerPasword").focus();
	    i =1;
	    return false;
	}
	
	var patternpw_caps = new RegExp(/(?=.*[A-Z])/);
	if(!patternpw_caps.test(t)){
		alert("Password should contain atleast 1 upper case letter.");
		$("#reg_mc_frm #registerPasword").focus();
	    i =1;
	    return false;
	}
	
	var patternpw_symbol = new RegExp(/(?=.*\W)/);
	if(!patternpw_symbol.test(t)){
		alert("Password should contain atleast 1 symbol (except #).");
		$("#reg_mc_frm #registerPasword").focus();
	    i =1;
	    return false;
	}
	
	var patternpw = new RegExp(/((?=.*\d)(?=.*[A-Z])(?=.*\W).{8,})/);
	if(!patternpw.test(t)){
		alert("Password should be 8 or more characters, atleast 1 number, 1 symbol (except #) and 1 upper case letter.");
		$("#reg_mc_frm #registerPasword").focus();
	    i =1;
	    return false;
	}
	
	if(t.match(/#/)){
		i=1;
		alert("Password should not contain # characters.");
		$("#reg_mc_frm #registerPasword").focus();
		return false
	}
	
	if(n != t){
		alert("Password and confirm password values doesnot match.");
		$("#reg_mc_frm #registerConfPasword").focus();
		i=1;
		return false
	}

	if(r == ""){
		alert("please enter email address.");
		i=1;
		$("#reg_mc_frm #registerEmail").focus();
		return false
	}
	
	var s=/^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/;
	if(!s.test(r)){
		alert("please enter valid email address.");
		i=1;
		$("#reg_mc_frm #registerEmail").focus();
		return false
	}

	if(i == 0) {
		$.ajax({
			url : MC_URL+"mccode/common/unameAutosuggest.php?q_f=checkuserA&uname="+e+'&format=json',
			type : "GET",
			dataType : "jsonp",
			crossDomain : true,
			success : function(json_data) {
				var succ_sts = $.trim(json_data.msg);
				
				if(succ_sts == "Yes" && succ_sts.length == 3){
					$("#reg_mc_frm").removeAttr("onsubmit");
					$("#reg_mc_frm").attr("action", MC_URL+"mccode/common/commonRegistration.php");
					$("#reg_mc_frm").submit();
				} else {
					//alert("Username not available.");
					suggest_mcuser_ids();
					$("#reg_mc_frm #registerName").focus();
				}
			}
		})
	}
    return false
}

//Facebook Login Popup
function openFacebookLoginRegPopup(){
	//var e = "http://login.moneycontrol.com/social_user/Login_mc.php?fblogin=1&loginsec=mc&returl";
	var e = "https://mmb.moneycontrol.com/social_user/Login_mc.php?fblogin=1&loginsec=mc&returl";
	
    mctop_setCookie("returl", location.href, 1);
    var t = navigator.userAgent.match("MSIE (.)");
    var n = t&&t.length>1?t[1]:"";
    
	if(n != "" && n > 6){
        fbLoginWindow = window.open(e,"FacebookLogin","toolbar=yes,location=yes,status=yes,menubar=yes,scrollbars=yes,resizable=yes,width=850,height=500,left=180,top=15");
	}else{
        fbLoginWindow = window.open(e,"FacebookLogin","toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=no,width=850,height=500,left=180,top=15");
	}
	
	if(window.focus){ fbLoginWindow.focus(); }
	return false
}

//Twitter Login Popup
function openTwitterLoginRegPopup() {
	var e = "http://login.moneycontrol.com/social_user/getTwitterDatamc.php?loginsec=mc&twlogin";
	
    mctop_setCookie("returl", location.href, 1);
    var t = navigator.userAgent.match("MSIE (.)");
    var n = t&&t.length>1?t[1]:"";
    
	if(n != "" && n > 6){
        twLoginWindow = window.open(e,"TwitterLogin","toolbar=yes,location=yes,status=yes,menubar=yes,scrollbars=yes,resizable=yes,width=800,height=400,left=230,top=15");
	}else{
        twLoginWindow = window.open(e,"TwitterLogin","toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=no,width=800,height=400,left=230,top=15");
	}
	
	if(window.focus){ twLoginWindow.focus(); }
	
	return false;
}

//Google Login Popup
function openGoogleLoginRegPopup() {
	var e = "http://login.moneycontrol.com/social_user/Login_mc.php?loginsec=mc&glogin";
	
    mctop_setCookie("returl", location.href, 1);
    var t = navigator.userAgent.match("MSIE (.)");
    var n = t&&t.length>1?t[1]:"";
    
	if(n != "" && n > 6){
        ggLoginWindow = window.open(e,"GoogleLogin","toolbar=yes,location=yes,status=yes,menubar=yes,scrollbars=yes,resizable=yes,width=800,height=400,left=230,top=15");
	}else{
        ggLoginWindow = window.open(e,"GoogleLogin","toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=no,width=800,height=400,left=230,top=15");
	}
	
	if(window.focus){ ggLoginWindow.focus(); }
	
	return false;
}

//Yahoo Login Popup(Not in use-openYahooLoginRegPopup)
function openYahooLoginRegPopup() {
	var e = "http://login.moneycontrol.com/social_user/Login_mc.php?ylogin&returl=";
	
    mctop_setCookie("returl", location.href, 1);
    var t = navigator.userAgent.match("MSIE (.)");
    var n = t&&t.length>1?t[1]:"";
	
    if(n != "" && n > 6){
        yhLoginWindow = window.open(e,"YahooLogin","toolbar=yes,location=yes,status=yes,menubar=yes,scrollbars=yes,resizable=yes,width=800,height=400,left=230,top=15");
	}else{
        yhLoginWindow = window.open(e,"YahooLogin","toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=no, width=800,height=400,left=230,top=15");
	}
	
	if(window.focus){ yhLoginWindow.focus(); }
	
	return false
}

//Encryption function(SHA1)
function SHA1(msg) {
    function rotate_left(n,s) {
        var t4 = ( n<<s ) | (n>>>(32-s));
        return t4;
    };
    function lsb_hex(val) {
        var str="";
        var i;
        var vh;
        var vl;
        for( i=0; i<=6; i+=2 ) {
            vh = (val>>>(i*4+4))&0x0f;
            vl = (val>>>(i*4))&0x0f;
            str += vh.toString(16) + vl.toString(16);
        }
        return str;
    };
    function cvt_hex(val) {
        var str="";
        var i;
        var v;
        for( i=7; i>=0; i-- ) {
          v = (val>>>(i*4))&0x0f;
          str += v.toString(16);
        }
        return str;
    };
    function Utf8Encode(string) {
        string = string.replace(/\r\n/g,"\n");
        var utftext = "";
        for (var n = 0; n < string.length; n++) {
          var c = string.charCodeAt(n);
          if (c < 128) {
            utftext += String.fromCharCode(c);
          }
          else if((c > 127) && (c < 2048)) {
            utftext += String.fromCharCode((c >> 6) | 192);
            utftext += String.fromCharCode((c & 63) | 128);
          }
          else {
            utftext += String.fromCharCode((c >> 12) | 224);
            utftext += String.fromCharCode(((c >> 6) & 63) | 128);
            utftext += String.fromCharCode((c & 63) | 128);
          }
        }
        return utftext;
    };
    var blockstart;
    var i, j;
    var W = new Array(80);
    var H0 = 0x67452301;
    var H1 = 0xEFCDAB89;
    var H2 = 0x98BADCFE;
    var H3 = 0x10325476;
    var H4 = 0xC3D2E1F0;
    var A, B, C, D, E;
    var temp;
    msg = Utf8Encode(msg);
    var msg_len = msg.length;
    var word_array = new Array();
    for( i=0; i<msg_len-3; i+=4 ) {
        j = msg.charCodeAt(i)<<24 | msg.charCodeAt(i+1)<<16 |
        msg.charCodeAt(i+2)<<8 | msg.charCodeAt(i+3);
        word_array.push( j );
    }
    switch( msg_len % 4 ) {
        case 0:
          i = 0x080000000;
        break;
        case 1:
          i = msg.charCodeAt(msg_len-1)<<24 | 0x0800000;
        break;
        case 2:
          i = msg.charCodeAt(msg_len-2)<<24 | msg.charCodeAt(msg_len-1)<<16 | 0x08000;
        break;
        case 3:
          i = msg.charCodeAt(msg_len-3)<<24 | msg.charCodeAt(msg_len-2)<<16 | msg.charCodeAt(msg_len-1)<<8  | 0x80;
        break;
    }
    word_array.push( i );
    while( (word_array.length % 16) != 14 ) word_array.push( 0 );
    word_array.push( msg_len>>>29 );
    word_array.push( (msg_len<<3)&0x0ffffffff );
    for ( blockstart=0; blockstart<word_array.length; blockstart+=16 ) {
        for( i=0; i<16; i++ ) W[i] = word_array[blockstart+i];
        for( i=16; i<=79; i++ ) W[i] = rotate_left(W[i-3] ^ W[i-8] ^ W[i-14] ^ W[i-16], 1);
        A = H0;
        B = H1;
        C = H2;
        D = H3;
        E = H4;
        for( i= 0; i<=19; i++ ) {
          temp = (rotate_left(A,5) + ((B&C) | (~B&D)) + E + W[i] + 0x5A827999) & 0x0ffffffff;
          E = D;
          D = C;
          C = rotate_left(B,30);
          B = A;
          A = temp;
        }
        for( i=20; i<=39; i++ ) {
          temp = (rotate_left(A,5) + (B ^ C ^ D) + E + W[i] + 0x6ED9EBA1) & 0x0ffffffff;
          E = D;
          D = C;
          C = rotate_left(B,30);
          B = A;
          A = temp;
        }
        for( i=40; i<=59; i++ ) {
          temp = (rotate_left(A,5) + ((B&C) | (B&D) | (C&D)) + E + W[i] + 0x8F1BBCDC) & 0x0ffffffff;
          E = D;
          D = C;
          C = rotate_left(B,30);
          B = A;
          A = temp;
        }
        for( i=60; i<=79; i++ ) {
          temp = (rotate_left(A,5) + (B ^ C ^ D) + E + W[i] + 0xCA62C1D6) & 0x0ffffffff;
          E = D;
          D = C;
          C = rotate_left(B,30);
          B = A;
          A = temp;
        }
        H0 = (H0 + A) & 0x0ffffffff;
        H1 = (H1 + B) & 0x0ffffffff;
        H2 = (H2 + C) & 0x0ffffffff;
        H3 = (H3 + D) & 0x0ffffffff;
        H4 = (H4 + E) & 0x0ffffffff;
    }
    var temp = cvt_hex(H0) + cvt_hex(H1) + cvt_hex(H2) + cvt_hex(H3) + cvt_hex(H4);

    return temp.toLowerCase();

}

/* MC Login and Register code (END) */

function readCookie(e){
	var t=e+"=";
    var n=document.cookie.split(";");
	
    for(var r=0;r<n.length;r++){
		var i=n[r];
        while(i.charAt(0)==" ")i=i.substring(1,i.length);
        if(i.indexOf(t)==0)return i.substring(t.length,i.length)
	}
	
	return false;
}

function mctop_setCookie(e,t,n){
    var r=new Date;
    r.setDate(r.getDate()+n);
    var i=escape(t)+(n==null?"":"; expires="+r.toUTCString())+"; path=/; domain=.moneycontrol.com; ";
	document.cookie=e+"="+i
}

function mctop_getCookie(e){
    var t,n,r,i=document.cookie.split(";");
    for(t=0;t<i.length;t++){
        n=i[t].substr(0,i[t].indexOf("="));
        r=i[t].substr(i[t].indexOf("=")+1);
        n=n.replace(/^\s+|\s+$/g,"");
        if(n==e){
            return unescape(r)
		}
	}
}

/*
function referesh_hamburger_menu_top_news() {
	var hamburger_menu_top_news_request;
	if( hamburger_menu_top_news_request != null ) { 
		hamburger_menu_top_news_request.abort();
		hamburger_menu_top_news_request = null;
	}
	hamburger_menu_top_news_request = $.ajax({
		url : 'https://www.moneycontrol.com/techmvc/mc_widgets/hamburger_menu_top_news/?classic=true',
		type : "POST",
		dataType : "html",
		cache: true,
		error: function( obj, errorMsg, d ) {
			/* alert( 'Unable to process request - ' + errorMsg + '- ' + d ); * /
		},
		success : function( html_body ) {
			if( html_body.length > 10 ) {
				$( '.hamburger_menu_desktop .hmb_right' ).html( html_body );
			}
		}
	});
}
*/

function referesh_forum_user_profile() {
	var user_token_normal = readCookie( 'token-normal' );

	if( user_token_normal != '' ) {
		var forum_link_request;
		if( forum_link_request != null ) { 
			forum_link_request.abort();
			forum_link_request = null;
		}

		forum_link_request = $.ajax({
			url : 'https://www.moneycontrol.com/techmvc/ajaxcontent/generate_forum_links/' + user_token_normal + '/?classic=true',
			type : "POST",
			dataType : "text",
			cache: true,
			error: function( obj, errorMsg, d ) {
				// alert( 'Unable to process request - ' + errorMsg + '- ' + d );
			},
			success : function( data ) {
				if( data.length > 85 ) {
					let output = JSON.parse( data );
					if( output.generate_forum_links.status == 'success' ) {
						let user_fname = $.trim( output.generate_forum_links.data.user_fname );
						let user_lname = $.trim( output.generate_forum_links.data.user_lname );

						let user_name = '';
						if( user_fname != '' ) {
							user_name = user_fname;
						}
						if( user_name != '' ) {
							user_name += ' ';
						}
						if( user_lname != '' ) {
							user_name += user_lname;
						}
						if( user_name == '' ) {
							user_name = 'User Profile';
						}

						$( '#forum_user_profile a' ).attr({
							'href' : output.generate_forum_links.data.user_profile_url + '#lhsMenu',
							'title' : user_name
						});
						$( '#forum_user_profile a' ).removeClass( 'linkSignIn' );
						$( '#forum_user_profile a' ).removeAttr('data-toggle data-target');
					}
				}
			}
		});
	} else {
		$( '#forum_user_profile a' ).attr({
			'href' : 'javascript:;',
			'title' : 'User Profile',
			'data-toggle' : 'modal',
			'data-target' : '#LoginModal'
		});
		$( '#forum_user_profile a' ).addClass( 'linkSignIn' );
	}
}

function referesh_personal_finance_upcoming_chat() {
	var upcoming_chat_request;
	if( upcoming_chat_request != null ) { 
		upcoming_chat_request.abort();
		upcoming_chat_request = null;
	}
	upcoming_chat_request = $.ajax({
		url : 'https://appfeeds.moneycontrol.com/jsonapi/pf/chat?status=upcoming',
		type : "GET",
		dataType : "text",
		cache: true,
		error: function( obj, errorMsg, d ) {
			// alert( 'Unable to process request - ' + errorMsg + '- ' + d );
		},
		success : function( data ) {
			if( data.length > 2 ) {
				let output = JSON.parse( data );
				if( Object.keys( output[0] ).length > 0 ) {
					let value = output[0];
					let html_body = null;

					let designation_organisation = null;
					if( value.celeb_desgn != '' ) {
						designation_organisation = $.trim( value.celeb_desgn );
					}
					if( designation_organisation != '' ) {
						designation_organisation += ' - ';
					}
					if( value.celeb_orgn != '' ) {
						designation_organisation += $.trim( value.celeb_orgn );
					}
					if( designation_organisation != '' ) {
						designation_organisation = ' | ' + designation_organisation;
					}

					html_body = '<span class="expert_link_chat">EXPERT CHAT</span>' +
								'<img src="https://images.moneycontrol.com/images' + value.exprt_img + '" width="30" height="30" alt="' + value.celeb_name + '" title="' + value.celeb_name + '" class="cht_thmb" />' +
								'<a href="javascript:;" title="' + value.preface + '" class="live_chat_txt">' + value.preface + '</a>' +
								'<span class="expernm">' + value.celeb_name + '</span> ' + designation_organisation +
								'<span class="live_now">' + value.cdate + '</span>';

					$( '.upcoming_expert_chat_box .expert_left' ).html( html_body );
					$( '.upcoming_expert_chat_box' ).show();
				}
			}
		}
	});
}

function referesh_personal_finance_live_chat() {
	var live_chat_request;
	if( live_chat_request != null ) { 
		live_chat_request.abort();
		live_chat_request = null;
	}
	live_chat_request = $.ajax({
		url : 'https://appfeeds.moneycontrol.com/jsonapi/pf/chat?status=live',
		type : "GET",
		dataType : "text",
		cache: true,
		error: function( obj, errorMsg, d ) {
			// alert( 'Unable to process request - ' + errorMsg + '- ' + d );
		},
		success : function( data ) {
			if( data.length > 2 ) {
				let output = JSON.parse( data );
				if( Object.keys( output[0] ).length > 0 ) {
					let value = output[0];
					let html_body = null;

					let designation_organisation = null;
					if( value.celeb_desgn != '' ) {
						designation_organisation = $.trim( value.celeb_desgn );
					}
					if( designation_organisation != '' ) {
						designation_organisation += ' - ';
					}
					if( value.celeb_orgn != '' ) {
						designation_organisation += $.trim( value.celeb_orgn );
					}
					if( designation_organisation != '' ) {
						designation_organisation = ' | ' + designation_organisation;
					}

					html_body = '<span class="expert_link_chat">CHAT WITH EXPERT</span>' +
								'<img src="https://images.moneycontrol.com/images' + value.exprt_img + '" width="30" height="30" alt="' + value.celeb_name + '" title="' + value.celeb_name + '" class="cht_thmb" />' +
								'<a href="http://mcchat.moneycontrol.com/" title="' + value.preface + '" class="live_chat_txt">' + value.preface + '</a>' +
								'<span class="expernm">' + value.celeb_name + '</span> ' + designation_organisation +
								'<span class="live_now"><span class="live_round"></span>LIVE NOW</span>';

					$( '.live_expert_chat_box .expert_left' ).html( html_body );
					$( '.live_expert_chat_box' ).show();
					$( '.upcoming_expert_chat_box' ).hide();
				}
			}
		}
	});
}

function referesh_videos_list() {
	var videos_list_request;
	if( videos_list_request != null ) { 
		videos_list_request.abort();
		videos_list_request = null;
	}
	videos_list_request = $.ajax({
		url : 'https://www.moneycontrol.com/techmvc/mc_widgets/mega_menu_video_list?classic=true',
		type : "POST",
		dataType : "html",
		cache: true,
		error: function( obj, errorMsg, d ) {
			/* alert( 'Unable to process request - ' + errorMsg + '- ' + d ); */
			console.log ( 'Unable to process request - ', errorMsg, '- ', d );
		},
		success : function( html_body ) {
			if( html_body.length > 10 ) {
				$( '.mega_menu_video_list_block' ).html( html_body );
				$( '.mega_menu_video_list_block' ).show();
			}
		}
	});
}

/* Hamburger Menu -> Start */
	/*
	$( '.open_hamburger' ).click(function() {
		let cid = $.trim( $( '#cid' ).val() );

		/* Checking for Be a Pro * /
		if( cid == '12' ) {
			cid = '16';	/* Set as Subscription * /
		}

		let element_id = 'HamburgerMenu_' + cid;

		if( !$( '.' + element_id ).length ) {
			element_id = 'HamburgerMenu_0';	/* Set as Market * /
		}

		$(this).next( '.hamburger_menu_desktop' ).show();
		$('body').addClass( 'body_open_hamburger' );

		/* Default selection for selected cid -> Start */
			/* For verticle L1 menu * /
			$( '.hamburger_sub_menu' ).removeClass( 'active' );
			$( '.' + element_id ).addClass( 'active' );

			/* For verticle L2 menu * /
			$( '.hamburger_menu_tab_pane' ).removeClass( 'active in' );
			$( '#' + element_id ).addClass( 'active in' );
		/* End <- Default selection for selected cid * /

		referesh_hamburger_menu_top_news();
	});
	*/

	$( '.open_hamburger' ).click(function() {
		let cid = $.trim( $( '#cid' ).val() );
		let element_id = 'HamburgerMenu_' + cid;

		var moneycontrol_hamburger_menu_request;
		if( moneycontrol_hamburger_menu_request != null ) { 
			moneycontrol_hamburger_menu_request.abort();
			moneycontrol_hamburger_menu_request = null;
		}
		moneycontrol_hamburger_menu_request = $.ajax({
			url : 'https://www.moneycontrol.com/techmvc/mc_widgets/moneycontrol_hamburger_menu/?classic=true',
			type : "POST",
			dataType : "html",
			cache: true,
			error: function( obj, errorMsg, d ) {
				/* alert( 'Unable to process request - ' + errorMsg + '- ' + d ); */
				console.log ( 'Unable to process request - ', errorMsg, '- ', d );
			},
			success : function( html_body ) {
				if( html_body.length > 10 ) {
					$( '.hamburger_menu_desktop' ).html( html_body );

					var mcpro = readCookieRevamp( 'mcpro' );
					if( mcpro == '1' ) {
						$( '.for_mcpro_users' ).show();
						$( '.for_nonpro_users' ).hide();
					} else {
						$( '.for_mcpro_users' ).hide();
						$( '.for_nonpro_users' ).show();
					}

					/* Checking for Be a Pro */
					if( cid == '12' ) {
						cid = '16';	/* Set as Subscription */
					}

					if( !$( '.' + element_id ).length ) {
						element_id = 'HamburgerMenu_0';	/* Set as Market */
					}

					$( '.hamburger_menu_desktop' ).show();
					$('body').addClass( 'body_open_hamburger' );

					/* Default selection for selected cid -> Start */
						/* For verticle L1 menu */
						$( '.hamburger_sub_menu' ).removeClass( 'active' );
						$( '.' + element_id ).addClass( 'active' );

						/* For verticle L2 menu */
						$( '.hamburger_menu_tab_pane' ).removeClass( 'active in' );
						$( '#' + element_id ).addClass( 'active in' );
					/* End <- Default selection for selected cid */

					$( '.close_hamburger' ).click(function() {
						$(this).parents().find( '.hamburger_menu_desktop' ).hide();
						$( 'body' ).removeClass( 'body_open_hamburger' );
					})
				}
			}
		});
	})

	$( '.close_hamburger' ).click(function() {
		$(this).parents().find( '.hamburger_menu_desktop' ).hide();
		$( 'body' ).removeClass( 'body_open_hamburger' );
	})

	$( '#forum_user_profile' ).click(function() {
		$( '.hamburger_menu_desktop' ).hide();
		$( 'body' ).removeClass( 'body_open_hamburger' );
	})

	if( $( '.global_menu' ).length ) {
		// $( '.global_menu > li > a' ).hover(function() {
		$( '.global_menu > li > a' ).hoverIntent(function() {
			let cid = $.trim( $(this).parent().attr( 'cid' ) );
			$(this).tab( 'show' );

			/* Run Only for Forum Menu */
			if( cid == '4' ) {
				referesh_forum_user_profile();
			}

		});

		// $( '.global_menu > li' ).hover(function() {
		$( '.global_menu > li' ).hoverIntent(function() {
			if( $(this).hasClass( 'hoverblock' ) ) {
				return;
			} else {
				$(this).find( 'a' ).tab( 'show' );
			}
		});

		$( '.global_menu > li' ).find('a').click(function() {
			$(this).parent().siblings().addClass( 'hoverblock' );
		});
	}
/* End <- Hamburger Menu */

/* A11Y: Added on keydown Event */
if( $( '.tophvr' ).length ) {
	$( '.tophvr' ).hover(function() {
		$(this).find( '.common_dropmenu' ).fadeIn();
		$(this).find( '.droplogbox' ).fadeIn();
	},function(){
		$(this).find( '.common_dropmenu' ).hide();
		$(this).find( '.droplogbox' ).hide();
	})
	.on('keydown', function (e) {
		const $menu = $(this).find('.common_dropmenu');
		const $logbox = $(this).find('.droplogbox');
		const $links = $menu.find('a'); // all links in dropdown

		if (e.key === "Enter" || e.key === " " || e.keyCode === 32) {
			e.preventDefault();

			// Always open on Enter/Space
			$menu.fadeIn();
			$logbox.fadeIn();

			// Move focus to first link
			if ($links.length) {
				setTimeout(() => $links.first().focus(), 50);
			}
		}

		if (e.key === "Escape" || e.keyCode === 27) {
			e.preventDefault();

			// Close on ESC
			$menu.hide();
			$logbox.hide();

			// Return focus to trigger
			$(this).focus();
		}

		// Keyboard navigation inside dropdown
		if (($menu.is(':visible')) && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
			e.preventDefault();
			const active = document.activeElement;
			const index = $links.index(active);

			if (e.key === "ArrowDown") {
				// Move to next link or loop to first
				const nextIndex = (index + 1) % $links.length;
				$links.eq(nextIndex).focus();
			}

			if (e.key === "ArrowUp") {
				// Move to previous link or loop to last
				const prevIndex = (index - 1 + $links.length) % $links.length;
				$links.eq(prevIndex).focus();
			}
		}
	});
}

if( $( '.main_nav' ).length ) {
	$( '.main_nav>li.sub_nav' ).hover( function() {
		let cid = $.trim( $(this).attr( 'cid' ) );

		/* Run Only for Personal Finance L1 Menu */
		if( cid == '8' ) {
			referesh_personal_finance_upcoming_chat();
			referesh_personal_finance_live_chat();
		}

		/* Run Only for Forum L1 Menu */
		if( cid == '4' ) {
			referesh_forum_user_profile();
		}

		/* Run Only for Videos L1 Menu */
		if( cid == '5' ) {
			referesh_videos_list();
		}
	});
}

if( $( '.trans_wrapper' ).length ) {
	$('.main_nav>li.sub_nav').hover(function(){
		$(this).parents().find('.trans_wrapper').show();
		// $('body').addClass('body_hidden');
	},function(){
		$(this).parents().find('.trans_wrapper').hide();
		// $('body').removeClass('body_hidden');
	})
}

/* A11Y: Added below block */
$(document).ready(function () {
	const $menuLi = $('.menu_l1.sub_nav');
	const $megaMenu = $menuLi.find('.mega_menu');

	// Open menu on Enter / Space when li is focused
	$menuLi.on('keydown', function (e) {
		if (e.key === "Enter" || e.key === " " || e.keyCode === 32) {
			e.preventDefault();
			openMegaMenu($(this));
		}
		if (e.key === "Escape" || e.keyCode === 27) {
			e.preventDefault();
			closeMegaMenu($(this));
			$(this).focus(); // return focus to li
		}
	});

	function openMegaMenu($li) {
		const $menu = $li.find('.mega_menu');
		$menu.show().removeAttr('hidden');
		$li.attr('aria-expanded', 'true');

		// Focus first link inside the mega menu
		const $firstLink = $menu.find('a, button').first();
		if ($firstLink.length) setTimeout(() => $firstLink.focus(), 50);
	}

	function closeMegaMenu($li) {
		const $menu = $li.find('.mega_menu');
		$menu.hide().attr('hidden', true);
		$li.attr('aria-expanded', 'false');
	}

});

$(document).ready(function () {
	const $searchInput = $('#search_str');
	const $suggestionBoxWrapper = $('.trend_searchbx.sugBox'); // Target the main wrapper div

	// Show dropdown on focus
	$searchInput.on('focus', function () {
		$suggestionBoxWrapper.show();
	});

	// Hide dropdown on Esc key (even if focus is on input)
	$searchInput.on('keydown', function (e) {
		if (e.key === "Escape" || e.keyCode === 27) {
			e.preventDefault();
			$suggestionBoxWrapper.hide(); // Hide the whole div
			$searchInput.blur(); // optional: remove focus
		}
	});

	// Also catch Esc key when focus is inside <li> or <a>
	$suggestionBoxWrapper.on('keydown', 'li, a', function (e) {
		if (e.key === "Escape" || e.keyCode === 27) {
			e.preventDefault();
			$suggestionBoxWrapper.hide();
			$searchInput.focus(); // bring focus back to input
		}
	});

	// Close dropdown when clicking outside
	$(document).on('click', function (e) {
		if (!$(e.target).closest('.trend_searchbx.sugBox, #search_str').length) {
			$suggestionBoxWrapper.hide();
		}
	});
});

$(document).ready(function () {
	const $hamburgerTrigger = $(".open_hamburger");
	const $hamburgerMenu = $(".hamburger_menu_desktop");

	// Show menu on Enter or Space key
	$hamburgerTrigger.on("keydown", function (e) {
		if (e.key === "Enter" || e.key === " " || e.keyCode === 13 || e.keyCode === 32) {
			e.preventDefault();
			$hamburgerMenu.css("display", "block");
			$hamburgerTrigger.attr("aria-expanded", "true");
		}
	});

	// Close menu on Esc key
	$(document).on("keydown", function (e) {
		if (e.key === "Escape" || e.keyCode === 27) {
			if ($hamburgerMenu.is(":visible")) {
				$hamburgerMenu.css("display", "none");
				$hamburgerTrigger.attr("aria-expanded", "false").focus(); // return focus to trigger
			}
		}
	});

});

$(document).ready(function () {
	// Add aria-current="page" to the active menu link
	$('.main_nav li.active a').attr('aria-current', 'page');
});