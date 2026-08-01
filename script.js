const screens = [...document.querySelectorAll('.screen')];

const show = (id) => {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  
  // Custom action when entering a screen
  if (id === 'final') {
    // Automatically trigger the love note after 1.5 seconds
    setTimeout(() => {
      document.getElementById('loveNoteModal').classList.add('active');
    }, 1500);
  }
};

const yes = document.getElementById('yes');
const no = document.getElementById('no');
const tease = document.getElementById('tease');
const dateInput = document.getElementById('dateInput');
const chosenDate = document.getElementById('chosenDate');
const chosenActivity = document.getElementById('chosenActivity');
const loveNoteModal = document.getElementById('loveNoteModal');
const closeNote = document.getElementById('closeNote');
const ticketClickable = document.getElementById('ticketClickable');

let noCount = 0;

// Celebrate YES with heart particles
const spawnHearts = (e) => {
  const heartEmojis = ['💖', '💗', '💓', '💘', '💝', '❤️', '💕'];
  const rect = yes.getBoundingClientRect();
  const x = e.clientX || (rect.left + rect.width / 2);
  const y = e.clientY || (rect.top + rect.height / 2);

  for (let i = 0; i < 15; i++) {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    
    // Position around the click or button
    heart.style.left = (x + (Math.random() * 60 - 30) - 12) + 'px';
    heart.style.top = (y + (Math.random() * 40 - 20) - 12) + 'px';
    
    // Random float rotation
    const rotation = (Math.random() * 60 - 30);
    heart.style.setProperty('--rot', `${rotation}deg`);
    
    // Vary size and animation delay slightly
    const scale = 0.5 + Math.random() * 0.8;
    heart.style.transform = `scale(${scale})`;
    heart.style.animationDelay = (Math.random() * 0.2) + 's';

    document.body.appendChild(heart);
    
    // Cleanup
    setTimeout(() => heart.remove(), 1400);
  }
};

yes.onclick = (e) => {
  spawnHearts(e);
  // Give a small delay to let the hearts burst before switching screens
  setTimeout(() => {
    show('yay');
  }, 400);
};

no.onclick = () => {
  noCount++;
  
  // Continuously scale YES button. Double the scale factor starting from 5th click and make it fixed to cover screen.
  let currentScale = 1;
  if (noCount < 5) {
    currentScale = 1 + noCount * 0.25;
    yes.style.transform = `scale(${currentScale})`;
  } else {
    currentScale = 2 * Math.pow(2, noCount - 4);
    yes.style.position = 'fixed';
    yes.style.zIndex = '9999';
    yes.style.top = '50%';
    yes.style.left = '50%';
    yes.style.transform = `translate(-50%, -50%) scale(${currentScale})`;
  }
  
  // Exact teaser phrases matching the reference video
  const lines = [
    'Are you sure? ♡',
    'Babe please 🥺',
    'Don\'t do this',
    'I\'m gonna cry..',
    'Heart broken </3'
  ];
  tease.textContent = lines[(noCount - 1) % lines.length];
  
  // Dynamic button jump within screen/card boundary limits
  no.classList.add('shake');
  setTimeout(() => no.classList.remove('shake'), 250);
  
  if (noCount > 3) {
    no.style.position = 'relative';
    no.style.zIndex = '10000';
    // Dynamically calculate movement bounds relative to window dimensions
    const rangeX = Math.min(80, window.innerWidth / 5);
    const rangeY = Math.min(35, window.innerHeight / 15);
    const randomX = Math.random() * (rangeX * 2) - rangeX;
    const randomY = Math.random() * (rangeY * 2) - rangeY;
    
    no.style.left = `${randomX}px`;
    no.style.top = `${randomY}px`;
  }
};

// Handle transitions
document.querySelector('[data-next]').onclick = () => show('date');

// Enforce year 2026 constraint on date input changes
dateInput.addEventListener('change', () => {
  if (dateInput.value) {
    const parts = dateInput.value.split('-');
    if (parts[0] !== '2026') {
      parts[0] = '2026';
      dateInput.value = parts.join('-');
    }
  }
});

document.getElementById('dateNext').onclick = () => {
  if (!dateInput.value) {
    dateInput.focus();
    // Add visual feedback (shake date input)
    dateInput.classList.add('shake');
    setTimeout(() => dateInput.classList.remove('shake'), 250);
    return;
  }
  show('activity');
};

let activity = '';
const gridButtons = document.querySelectorAll('.grid button');

gridButtons.forEach(btn => {
  btn.onclick = () => {
    gridButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    
    // Extract textual activity and strip out emojis for uppercase ticket view
    const cleanText = btn.textContent.replace(/[^\x00-\x7F]/g, "").trim(); 
    activity = cleanText;
  };
});

// Submit date choice to Web3Forms email service
const submitResponse = async (dateVal, activityVal) => {
  // Configured Web3Forms Access Key
  const accessKey = "cb233d8f-50da-43d2-bb3d-ce8dd71df199"; 
  
  if (!accessKey || accessKey === "YOUR_ACCESS_KEY_HERE") {
    console.log("Web3Forms access key not configured. Email notification skipped.");
    return;
  }

  try {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: "New Date Choice Locked In! 💖",
        from_name: "Date Proposal App",
        date: dateVal,
        activity: activityVal
      })
    });
  } catch (error) {
    console.error("Error sending email notification:", error);
  }
};

document.getElementById('lock').onclick = () => {
  if (!activity) {
    // Alert or bounce the grid to select
    const grid = document.querySelector('.grid');
    grid.classList.add('shake');
    setTimeout(() => grid.classList.remove('shake'), 250);
    return;
  }
  
  const d = new Date(dateInput.value + 'T00:00:00');
  
  // Format the date nicely to match the video: e.g. "Thu, August 6, 2026"
  const formattedDate = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  
  chosenDate.textContent = formattedDate;
  chosenActivity.textContent = activity.toUpperCase(); // Capitalized as "SURPRISE ME"
  
  // Submit choices silently in the background
  submitResponse(formattedDate, activity);
  
  show('final');
};

// Close and Reopen note file modal
closeNote.onclick = () => {
  loveNoteModal.classList.remove('active');
};

ticketClickable.onclick = () => {
  loveNoteModal.classList.add('active');
};
