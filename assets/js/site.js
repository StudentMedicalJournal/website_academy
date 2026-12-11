/* SMJ Academy: Hero-Rotation (nur Startseite), Menü, Hinweisbanner */
(function(){
  var heroTrack = document.getElementById('heroTrack');
  if(heroTrack){
  var slides = Array.prototype.slice.call(heroTrack.querySelectorAll('.hero-slide'));
  var segs = Array.prototype.slice.call(document.querySelectorAll('.progress-seg'));
  var pauseBtn = document.getElementById('heroPause');
  var pauseIcon = document.getElementById('heroPauseIcon');
  var pauseLabel = document.getElementById('heroPauseLabel');
  var heroSection = document.getElementById('hero');
  var heroNet = document.getElementById('heroNet');
  var heroScatter = document.getElementById('heroScatter');

  var DURATION = 18000; // 15-20s Zielbereich
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var index = 0;
  var manualPaused = false;
  var hovering = false;
  var isPlaying = false;
  var timeoutId = null;
  var segmentStart = null;
  var remainingForSegment = DURATION;

  // progress bar: each segment gets a real fill span whose width is animated directly
  segs.forEach(function(seg){
    var fill = document.createElement('span');
    fill.className = 'seg-fill';
    seg.appendChild(fill);
  });

  function getFill(i){ return segs[i].querySelector('.seg-fill'); }

  function render(i){
    slides.forEach(function(s, si){ s.classList.toggle('is-active', si === i); });
    // Geometrisches Netzwerk-Motiv nur auf Slide 3 ("Geplante Projekte") ausblenden
    if(heroNet){ heroNet.style.display = (i === 1) ? '' : 'none'; }
    if(heroScatter){ heroScatter.style.display = (i === 0) ? '' : 'none'; }
    segs.forEach(function(seg, si){
      seg.setAttribute('aria-selected', si === i ? 'true' : 'false');
      var fill = getFill(si);
      fill.style.transition = 'none';
      if(si < i){ fill.style.width = '100%'; }
      else if(si === i){ fill.style.width = '0%'; }
      else { fill.style.width = '0%'; }
    });
    index = i;
  }

  function playCurrentFill(durationMs){
    var fill = getFill(index);
    fill.style.transition = 'none';
    fill.style.width = '0%';
    // force reflow
    void fill.offsetWidth;
    fill.style.transition = 'width ' + durationMs + 'ms linear';
    fill.style.width = '100%';
  }

  function freezeCurrentFill(){
    var fill = getFill(index);
    var computed = getComputedStyle(fill).width;
    var trackWidth = segs[index].getBoundingClientRect().width;
    var pct = trackWidth ? (parseFloat(computed) / trackWidth) * 100 : 0;
    fill.style.transition = 'none';
    fill.style.width = pct + '%';
    return pct;
  }

  function goTo(i, opts){
    opts = opts || {};
    clearTimeout(timeoutId);
    render(i);
    // Explizite Navigation (Skip/Segment-Klick) ignoriert bewusst den Hover-Pause-Status:
    // ein Klick ist eine aktive Interaktion und soll die Progress-Bar sofort weiterlaufen lassen,
    // auch wenn die Maus dafür gerade über dem Hero-Bereich schwebt.
    if(!reducedMotion && !manualPaused){
      isPlaying = true;
      segmentStart = Date.now();
      remainingForSegment = DURATION;
      playCurrentFill(DURATION);
      timeoutId = setTimeout(advance, DURATION);
    } else {
      isPlaying = false;
    }
  }

  function advance(){
    var next = (index + 1) % slides.length;
    goTo(next);
  }

  function updatePlaybackState(){
    var shouldPlay = !manualPaused && !hovering && !reducedMotion;
    if(shouldPlay && !isPlaying){
      isPlaying = true;
      segmentStart = Date.now();
      playCurrentFill(remainingForSegment);
      timeoutId = setTimeout(advance, remainingForSegment);
    } else if(!shouldPlay && isPlaying){
      isPlaying = false;
      clearTimeout(timeoutId);
      var elapsed = Date.now() - segmentStart;
      remainingForSegment = Math.max(DURATION - elapsed, 300);
      freezeCurrentFill();
    }
  }

  // init
  render(0);
  if(!reducedMotion){
    isPlaying = true;
    segmentStart = Date.now();
    remainingForSegment = DURATION;
    playCurrentFill(DURATION);
    timeoutId = setTimeout(advance, DURATION);
  } else {
    pauseBtn.style.display = 'none';
  }

  segs.forEach(function(seg, i){
    seg.addEventListener('click', function(){
      remainingForSegment = DURATION;
      goTo(i);
    });
  });

  var skipBtn = document.getElementById('heroSkip');
  skipBtn.addEventListener('click', function(){
    remainingForSegment = DURATION;
    goTo((index + 1) % slides.length);
  });

  pauseBtn.addEventListener('click', function(){
    manualPaused = !manualPaused;
    pauseBtn.setAttribute('aria-pressed', String(manualPaused));
    pauseIcon.textContent = manualPaused ? '▶' : '❚❚';
    pauseLabel.textContent = manualPaused ? 'Automatischen Wechsel fortsetzen' : 'Automatischen Wechsel pausieren';
    updatePlaybackState();
  });

  heroSection.addEventListener('mouseenter', function(){ hovering = true; updatePlaybackState(); });
  heroSection.addEventListener('mouseleave', function(){ hovering = false; updatePlaybackState(); });
  heroSection.addEventListener('focusin', function(){ hovering = true; updatePlaybackState(); });
  heroSection.addEventListener('focusout', function(){ hovering = false; updatePlaybackState(); });

  }
  // --- nav toggle ---
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  siteNav.querySelectorAll('a.nav-link').forEach(function(link){
    link.addEventListener('click', function(){
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
  try{
    var siteBanner = document.getElementById('siteBanner');
    var bannerClose = document.getElementById('bannerClose');
    if(siteBanner){
      if(localStorage.getItem('smjBannerDismissed') === '1'){
        siteBanner.classList.add('is-hidden');
      }
      if(bannerClose){
        bannerClose.addEventListener('click', function(){
          siteBanner.classList.add('is-hidden');
          try{ localStorage.setItem('smjBannerDismissed', '1'); }catch(e){}
        });
      }
    }
  }catch(e){}
})();
