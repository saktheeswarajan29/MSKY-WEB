/*
 * Shared MSKY site interactions: navigation, preloader, slider resizing,
 * service selection, carousels, and contact form behavior.
 */
(function($) {
	
	"use strict";

	//Hide Loading Box (Preloader)
	function handlePreloader() {
		if($('.preloader').length){
			var $preloader = $('.preloader');
			$preloader.delay(1750).queue(function(next) {
				$(this).css({
				opacity: '0',
				visibility: 'hidden'
				});
				next();
			}).delay(200).queue(function(next) {
				$(this).remove();
				next();
			});
		}
	}
	
	//Update header style + Scroll to Top
	function headerStyle() {
		if($('.main-header').length){
			var windowpos = $(window).scrollTop();
			if (windowpos >= 250) {
				$('.main-header').addClass('fixed-header');
				$('.scroll-to-top').fadeIn(150);
			} else {
				$('.main-header').removeClass('fixed-header');
				$('.scroll-to-top').fadeOut(150);
			}
		}
	}
	
	headerStyle();

	function setCurrentNavigationItem(hash) {
		var target = hash.replace(/^#/, '');
		if (!target) {
			return;
		}

		var $links = $('.main-header .navigation a').filter(function() {
			var href = $(this).attr('href') || '';
			var hashIndex = href.indexOf('#');
			return hashIndex !== -1 && href.slice(hashIndex + 1) === target;
		});
		var $activeItems = $();

		$links.each(function() {
			$activeItems = $activeItems.add($(this).closest('.navigation > li'));
		});

		if (!$activeItems.length) {
			return;
		}

		$('.main-header .navigation > li').removeClass('current current-menu-item');
		$activeItems.addClass('current');
	}

	$('.main-header .navigation > li > a').on('click', function() {
		var href = $(this).attr('href') || '';
		var hashIndex = href.indexOf('#');
		if (hashIndex !== -1) {
			setCurrentNavigationItem(href.slice(hashIndex));
		}
	});

	$(window).on('hashchange', function() {
		setCurrentNavigationItem(window.location.hash);
	});

	setCurrentNavigationItem(window.location.hash);
	
	//Submenu Dropdown Toggle
	if($('.main-header li.dropdown ul').length){
		$('.main-header li.dropdown').append('<div class="dropdown-btn"><span aria-hidden="true">&#9662;</span></div>');
		
		//Dropdown Button
		$('.main-header li.dropdown .dropdown-btn').on('click', function() {
			$(this).prev('ul').stop(true, true).slideToggle(150);
		});
		
		//Only keep placeholder dropdown links from navigating.
		$('.navigation li.dropdown > a').on('click', function(e) {
			if ($(this).attr('href') === '#') {
				e.preventDefault();
				$(this).parent().toggleClass('is-active');
			}
		});
	}

	//Show the selected service details on the services page.
	$('.msky-services-grid').on('click', '.msky-service-card', function() {
		var $card = $(this);
		var $cards = $card.closest('.msky-services-grid').find('.msky-service-card');
		var detailsId = $card.attr('aria-controls');
		var shouldOpen = detailsId && !$card.hasClass('is-active');

		$cards.removeClass('is-active').attr('aria-pressed', 'false').attr('aria-expanded', 'false');

		if (!detailsId) {
			$card.addClass('is-active').attr('aria-pressed', 'true');
			return;
		}

		$('.msky-service-details .msky-service-detail').attr('hidden', true);
		if (shouldOpen) {
			var $details = $('#' + detailsId);
			$card.addClass('is-active').attr('aria-pressed', 'true').attr('aria-expanded', 'true');
			$details.removeAttr('hidden');
			$('html, body').stop(true).animate({scrollTop: $details.offset().top - 100}, 200);
		}
	});

	$('.msky-services-grid').on('keydown', '.msky-service-card', function(e) {
		if (e.keyCode === 13 || e.keyCode === 32) {
			e.preventDefault();
			$(this).trigger('click');
		}
	});

	function openServiceFromHash(hash) {
		if (!$('.msky-services-grid').length) {
			return;
		}

		var targetId = decodeURIComponent((hash || '').replace(/^#/, '') || '');
		if (!targetId) {
			return;
		}

		var target = document.getElementById(targetId);
		var $card = target && $(target).hasClass('msky-service-card') ? $(target) : $('.msky-service-card').filter(function() {
			return $(this).attr('aria-controls') === targetId;
		});
		if ($card.length) {
			$card.trigger('click');
		}
	}

	$(window).on('hashchange', function() {
		openServiceFromHash(window.location.hash);
	});

	openServiceFromHash(window.location.hash);

	//Revolution Slider
	if($('.main-slider .tp-banner').length){
		
		var MainSlider = $('.main-slider');
		var slideOverlay =  "'"+ MainSlider.attr('data-slide-overlay') +"'";
		var slider = $('.main-slider .tp-banner');
		var getSliderDimensions = function(viewportWidth) {
			var startHeight = parseInt(MainSlider.attr('data-start-height'), 10);
			if (viewportWidth <= 767) {
				var sliderTop = Math.max(0, MainSlider[0].getBoundingClientRect().top);
				startHeight = Math.max(220, Math.min(440, Math.floor(window.innerHeight - sliderTop - 2)));
			} else if (viewportWidth <= 1280) {
				startHeight = Math.min(560, Math.max(440, Math.round(viewportWidth * 0.5)));
			} else if (viewportWidth >= 3840) {
				startHeight = Math.min(1200, Math.round(window.innerHeight * 0.6));
			} else if (viewportWidth >= 1920) {
				startHeight = Math.min(850, Math.round(window.innerHeight * 0.75));
			} else {
				startHeight = 700;
			}
			var startWidth = viewportWidth >= 3840 ? Math.min(viewportWidth, 3840) :
				viewportWidth >= 2560 ? viewportWidth :
				viewportWidth >= 1600 ? 1600 : Math.min(viewportWidth, 1200);
			return { startWidth:startWidth, startHeight:startHeight };
		};
		var sliderDimensions = getSliderDimensions(window.innerWidth);
		var sliderResizeTimer;
		var updateSliderDimensions = function() {
			var options = slider.parent().find('.tp-bannertimer').data('opt');
			if (!options) {
				console.error('Unable to resize the Revolution Slider because its options are unavailable.');
				return;
			}
			var dimensions = getSliderDimensions(window.innerWidth);
			if (parseInt(options.startwidth, 10) === dimensions.startWidth &&
				parseInt(options.startheight, 10) === dimensions.startHeight) {
				return;
			}
			options.startwidth = dimensions.startWidth;
			options.startheight = dimensions.startHeight;
			slider.revredraw();
		};

		slider.on('revolution.slide.onbeforeswap', function() {
			if (window.innerWidth <= 767) {
				MainSlider.addClass('slider-transitioning');
			}
		});
		slider.on('revolution.slide.onafterswap', function() {
			MainSlider.removeClass('slider-transitioning');
		});
		slider.on('revolution.slide.onloaded', function() {
			updateSliderDimensions();
			$(window).on('resize.mskySlider', function() {
				clearTimeout(sliderResizeTimer);
				sliderResizeTimer = setTimeout(updateSliderDimensions, 120);
			});
		});
		
		slider.show().revolution({
		  dottedOverlay: slideOverlay,
		  delay:50000,
		  startwidth:sliderDimensions.startWidth,
		  startheight:sliderDimensions.startHeight,
		  hideThumbs:600,

		  thumbWidth:80,
		  thumbHeight:50,
		  thumbAmount:5,

		  navigationType:"bullet",
		  navigationArrows:"solo",
		  navigationStyle:"preview3",

		  touchenabled:"on",
		  onHoverStop:"off",

		  swipe_velocity: 0.7,
		  swipe_min_touches: 1,
		  swipe_max_touches: 1,
		  drag_block_vertical: false,

		  parallax:"mouse",
		  parallaxBgFreeze:"on",
		  parallaxLevels:[7,4,3,2,5,4,3,2,1,0],

		  keyboardNavigation:"off",

		  navigationHAlign:"center",
		  navigationVAlign:"bottom",
		  navigationHOffset:0,
		  navigationVOffset:50,

		  soloArrowLeftHalign:"left",
		  soloArrowLeftValign:"center",
		  soloArrowLeftHOffset:20,
		  soloArrowLeftVOffset:0,

		  soloArrowRightHalign:"right",
		  soloArrowRightValign:"center",
		  soloArrowRightHOffset:20,
		  soloArrowRightVOffset:0,

		  shadow:0,
		  fullWidth:"on",
		  fullScreen:"off",

		  spinner:"spinner4",

		  stopLoop:"off",
		  stopAfterLoops:-1,
		  stopAtSlide:-1,

		  shuffle:"off",

		  autoHeight:"off",
		  forceFullWidth:"on",

		  hideThumbsOnMobile:"on",
		  hideNavDelayOnMobile:1500,
		  hideBulletsOnMobile:"on",
		  hideArrowsOnMobile:"on",
		  hideThumbsUnderResolution:0,

		  hideSliderAtLimit:0,
		  hideCaptionAtLimit:0,
		  hideAllCaptionAtLilmit:0,
		  startWithSlide:0,
		  videoJsPath:"",
		  fullScreenOffsetContainer: ""
	  });
	}
	
	//Fade Image Carousel
	if ($('.fade-image-carousel').length) {
		$('.fade-image-carousel').bxSlider({
			controls:true,
			nextText: '<span aria-hidden="true">&rarr;</span>',
			prevText: '<span aria-hidden="true">&larr;</span>',
			adaptiveHeight:true,
			responsive:true,
			mode:'fade'
		});
	}
	
	//Jquery Spinner / Quantity Spinner
	if($('.quantity-spinner').length){
		 $('.quantity-spinner .plus').on('click', function() {
			var val = $(this).prev('.prod_qty').val();
			$(this).prev('.prod_qty').val((val*1)+1);
		});
		$('.quantity-spinner .minus').on('click', function(){
			var val = $(this).next('.prod_qty').val();
			if (val != 1 ){
			$(this).next('.prod_qty').val((val*1)-1);
			}
		});
	}
	
	//Project Tabs
	if($('.project-tabs').length){
		$('.project-tabs .tab-buttons .tab-btn').on('click', function(e) {
			e.preventDefault();
			var target = $($(this).attr('data-tab'));
			
			if ($(target).hasClass('active-tab')){
				return false;
			}else{
				target.parents('.project-section').find('.tab-buttons').find('.tab-btn').removeClass('active-btn');
				$(this).addClass('active-btn');
				target.parents('.project-section').find('.tabs-content').find('.tab').removeClass('active-tab');
				$(target).addClass('active-tab');
			}
		});
	}
	
	//Sortable Masonary with Filters
	function enableMasonry() {
		if($('.sortable-masonry').length){
	
			var winDow = $(window);
			// Needed variables
			var $container=$('.sortable-masonry .items-container');
			var $filter=$('.filter-btns');
	
			$container.isotope({
				filter:'*',
				 masonry: {
					columnWidth : 1 
				 },
				animationOptions:{
					duration:500,
					easing:'linear'
				}
			});
			
	
			// Isotope Filter 
			$filter.find('li').on('click', function(){
				var selector = $(this).attr('data-filter');
	
				try {
					$container.isotope({ 
						filter	: selector,
						animationOptions: {
							duration: 500,
							easing	: 'linear',
							queue	: false
						}
					});
				} catch(err) {
	
				}
				return false;
			});
	
	
			winDow.bind('resize', function(){
				var selector = $filter.find('li.active').attr('data-filter');

				$container.isotope({ 
					filter	: selector,
					animationOptions: {
						duration: 500,
						easing	: 'linear',
						queue	: false
					}
				});
			});
	
	
			var filterItemA	= $('.filter-btns li');
	
			filterItemA.on('click', function(){
				var $this = $(this);
				if ( !$this.hasClass('active')) {
					filterItemA.removeClass('active');
					$this.addClass('active');
				}
			});
		}
	}
	
	enableMasonry();
	
	//Accordion Box
	if($('.accordion-box').length){
		$(".accordion-box").on('click', '.acc-btn', function() {

			var target = $(this).parents('.accordion');

			if($(this).hasClass('active')!==true){
				$('.accordion .acc-btn').removeClass('active');
			}

			if ($(this).next('.acc-content').is(':visible')){
				return false;
			}else{
				$(this).addClass('active');
				$('.accordion').removeClass('active-block');
				$('.accordion .acc-content').stop(true, true).slideUp(150);
				target.addClass('active-block');
				$(this).next('.acc-content').stop(true, true).slideDown(150);
			}
		});
	}
	
	//Sponsors Carousel
	if ($('.sponsors-carousel li').length) {
		$('.sponsors-carousel').owlCarousel({
			loop:true,
			center:true,
			margin:30,
			nav:true,
			slideBy:1,
			smartSpeed: 1200,
			autoplay: true,
			autoplayTimeout: 5000,
			autoplaySpeed: 1200,
			navText: [ '<span aria-hidden="true">&lsaquo;</span>', '<span aria-hidden="true">&rsaquo;</span>' ],
			responsive:{
				0:{
					items:1
				},
				480:{
					items:2
				},
				600:{
					items:3
				},
				800:{
					items:4
				},
				1024:{
					items:5
				}
			}
		});    		
	}
	
	//Single Item Slider
	if ($('.single-item-carousel').length) {
		$('.single-item-carousel').owlCarousel({
			loop:true,
			margin:30,
			nav:true,
			smartSpeed: 700,
			autoplay: 4000,
			navText: [ '<span aria-hidden="true">&lsaquo;</span>', '<span aria-hidden="true">&rsaquo;</span>' ],
			responsive:{
				0:{
					items:1
				},
				480:{
					items:1
				},
				600:{
					items:1
				},
				800:{
					items:1
				},
				1024:{
					items:1
				}
			}
		});    		
	}
	
	// Five Item Carousel
	if ($('.five-item-carousel').length) {
		$('.five-item-carousel').owlCarousel({
			loop:true,
			margin:0,
			nav:true,
			smartSpeed: 500,
			autoplay: 4000,
			navText: [ '<span aria-hidden="true">&lsaquo;</span>', '<span aria-hidden="true">&rsaquo;</span>' ],
			responsive:{
				0:{
					items:1
				},
				480:{
					items:1
				},
				600:{
					items:2
				},
				1024:{
					items:3
				},
				1200:{
					items:4
				},
				1400:{
					items:5
				}
			}
		});    		
	}
	
	//Four Item Slider
	if ($('.four-item-carousel').length) {
		$('.four-item-carousel').owlCarousel({
			loop:true,
			margin:30,
			nav:true,
			smartSpeed: 700,
			autoplay: 4000,
			navText: [ '<span aria-hidden="true">&lsaquo;</span>', '<span aria-hidden="true">&rsaquo;</span>' ],
			responsive:{
				0:{
					items:1
				},
				480:{
					items:1
				},
				600:{
					items:2
				},
				800:{
					items:3
				},
				1024:{
					items:4
				}
			}
		});    		
	}
	
	//Custom Seclect Box
	if($('.custom-select-box').length){
		$('.custom-select-box').selectmenu().selectmenu('menuWidget').addClass('overflow');
	}
	
	//Tool Tip
	if($('[data-toggle="tooltip"]').length){
		$('[data-toggle="tooltip"]').tooltip();   
	}
	
	
	// Project Carousel Slider
	if ($('.project-single .image-carousel').length && $('.project-single .thumbs-carousel').length) {

		var $sync1 = $(".project-single .image-carousel"),
			$sync2 = $(".project-single .thumbs-carousel"),
			flag = false,
			duration = 500;

			$sync1
				.owlCarousel({
					loop:false,
					items: 1,
					margin: 0,
					nav: true,
					navText: [ '<span aria-hidden="true">&lsaquo;</span>', '<span aria-hidden="true">&rsaquo;</span>' ],
					dots: false,
					autoplay: true,
					autoplayTimeout: 5000
				})
				.on('changed.owl.carousel', function (e) {
					if (!flag) {
						flag = false;
						$sync2.trigger('to.owl.carousel', [e.item.index, duration, true]);
						flag = false;
					}
				});

			$sync2
				.owlCarousel({
					loop:false,
					margin: 22,
					items: 1,
					nav: false,
					navText: [ '<span class="icon flaticon-arrows-8"></span>', '<span class="icon flaticon-arrows-9"></span>' ],
					dots: false,
					center: false,
					autoplay: true,
					autoplayTimeout: 5000,
					responsive: {
						0:{
				            items:2,
				            autoWidth: false
				        },
				        400:{
				            items:2,
				            autoWidth: false
				        },
				        600:{
				            items:3,
				            autoWidth: false
				        },
				        900:{
				            items:5,
				            autoWidth: false
				        },
				        1000:{
				            items:5,
				            autoWidth: false
				        }
				    },
				})
				
		.on('click', '.owl-item', function () {
			$sync1.trigger('to.owl.carousel', [$(this).index(), duration, true]);
		})
		.on('changed.owl.carousel', function (e) {
			if (!flag) {
				flag = true;		
				$sync1.trigger('to.owl.carousel', [e.item.index, duration, true]);
				flag = false;
			}
		});
	}
	
	//Tabs Box
	if($('.tabs-box').length){
		$('.tabs-box .tab-buttons .tab-btn').on('click', function(e) {
			e.preventDefault();
			var target = $($(this).attr('data-tab'));
			
			if ($(target).is(':visible')){
				return false;
			}else{
				target.parents('.tabs-box').find('.tab-buttons').find('.tab-btn').removeClass('active-btn');
				$(this).addClass('active-btn');
				target.parents('.tabs-box').find('.tabs-content').find('.tab').fadeOut(0);
				target.parents('.tabs-box').find('.tabs-content').find('.tab').removeClass('active-tab');
				$(target).fadeIn(150);
				$(target).addClass('active-tab');
			}
		});
	}
	
	//Price Range Slider
	if($('.range-slider-price').length){

		var priceRange = document.getElementById('range-slider-price');

		noUiSlider.create(priceRange, {
			start: [ 100, 560 ],
			limit: 1000,
			behaviour: 'drag',
			connect: true,
			range: {
				'min': 100,
				'max': 1000
			}
		});

		var limitFieldMin = document.getElementById('min-value-rangeslider');
		var limitFieldMax = document.getElementById('max-value-rangeslider');

		priceRange.noUiSlider.on('update', function( values, handle ){
			(handle ? limitFieldMax : limitFieldMin).value = values[handle];
		});
	}
	
	//LightBox / Fancybox
	if($('.lightbox-image').length) {
		$('.lightbox-image').fancybox({
			openEffect  : 'fade',
			closeEffect : 'fade',
			helpers : {
				media : {}
			}
		});
	}
	
	//Contact Form Validation
	if($('#contact-form').length){
		$('#contact-form').validate({
			rules: {
				username: {
					required: true
				},
				email: {
					required: true,
					email: true
				},
				phone: {
					required: true
				},
				subject: {
					required: true
				},
				message: {
					required: true
				}
			}
		});
	}
	
	// Scroll to a Specific Div
	if($('.scroll-to-target').length){
		$(".scroll-to-target").on('click', function() {
			var target = $(this).attr('data-target');
		   // animate
		   $('html, body').animate({
			   scrollTop: $(target).offset().top
			 }, 250);
	
		});
	}
	
	// Elements Animation
	if($('.wow').length){
		var wow = new WOW(
		  {
			boxClass:     'wow',      // animated element css class (default is wow)
			animateClass: 'animated', // animation css class (default is animated)
			offset:       0,          // distance to the element when triggering the animation (default is 0)
			mobile:       false,       // trigger animations on mobile devices (default is true)
			live:         true       // act on asynchronously loaded content (default is true)
		  }
		);
		wow.init();
	}

/* ==========================================================================
   When document is Scrollig, do
   ========================================================================== */
	
	$(window).on('scroll', function() {
		headerStyle();
	});
	
/* ==========================================================================
   When document is loaded, do
   ========================================================================== */
	
	$(window).on('load', function() {
		handlePreloader();
		enableMasonry();
	});	

})(window.jQuery);