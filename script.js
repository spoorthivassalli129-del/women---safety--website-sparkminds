console.log('Script.js loading...');

/* ===== Initial Sample Data ===== */
var volunteers = [
  { name: "Rajesh Kumar", email: "rajesh@rescue.com", phone: "+91-9876543210", id: "RES001", points: 150, salary: 5000 },
  { name: "Priya Sharma", email: "priya@rescue.com", phone: "+91-9876543211", id: "RES002", points: 200, salary: 6000 },
  { name: "Amit Singh", email: "amit@rescue.com", phone: "+91-9876543212", id: "RES003", points: 180, salary: 5500 },
  { name: "Sneha Verma", email: "sneha@rescue.com", phone: "+91-9876543213", id: "RES004", points: 220, salary: 6500 },
  { name: "Vikram Patel", email: "vikram@rescue.com", phone: "+91-9876543214", id: "RES005", points: 190, salary: 5800 }
];

var savedInfoList = [
  "Rajesh Kumar rescued a woman from 'Going Alone' emergency at 28.61394, 77.20902 on 12/1/2024, 10:30 AM",
  "Priya Sharma rescued a woman from 'Someone Following' emergency at 28.61500, 77.21000 on 12/2/2024, 3:45 PM",
  "Amit Singh rescued a woman from 'Uncomfortable Insecure' emergency at 28.61250, 77.20750 on 12/3/2024, 8:15 PM",
  "Sneha Verma rescued a woman from 'Double Tap Emergency' at 28.61600, 77.21100 on 12/4/2024, 11:20 AM",
  "Vikram Patel rescued a woman from 'Countdown Emergency' at 28.61450, 77.20850 on 12/5/2024, 6:30 PM"
];

var feedbackList = [
  { feedback: "Amazing service! The volunteer arrived within 5 minutes and helped me feel safe.", rating: 5 },
  { feedback: "Very responsive team. I felt secure knowing help was on the way.", rating: 5 },
  { feedback: "The app is easy to use during emergencies. Great work!", rating: 4 },
  { feedback: "Quick response time and professional volunteers. Highly recommend!", rating: 5 },
  { feedback: "Saved my life! The double tap feature is brilliant.", rating: 5 }
];

var currentVolunteerIndex = 0;
var rating = 0;
var tapCount = 0;
var tapTimer;
var countdownInterval;
var mediaRecorder;
var audioChunks = [];
var recognition;
var mediaStream;
var map;
var marker;

/* ===== Map Setup ===== */
function initMap() {
  try {
    console.log('Initializing map...');
    map = L.map('map').setView([28.6139, 77.2090], 15);
    
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    marker = L.marker([28.6139, 77.2090]).addTo(map);
    console.log('Map initialized successfully!');
    
    // Try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          var lat = pos.coords.latitude;
          var lng = pos.coords.longitude;
          marker.setLatLng([lat, lng]);
          map.setView([lat, lng], 16);
          console.log('Location updated:', lat, lng);
        }, 
        function(error) {
          console.log('Geolocation error:', error.message);
        }
      );
    }
  } catch (e) {
    console.error('Map initialization error:', e);
  }
}

/* ===== Navigation Functions ===== */
function openEmergency() {
  console.log('Opening Emergency Alert');
  hideAllSections();
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('clickOptionArea').style.display = 'block';
}

function openCamera() {
  console.log('Opening Camera');
  hideAllSections();
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('cameraArea').style.display = 'block';
}

function openVolunteer() {
  console.log('Opening Volunteer Dashboard');
  hideAllSections();
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('volunteerArea').style.display = 'block';
  displayVolunteers();
}

function openSavedInfo() {
  console.log('Opening Saved Info');
  hideAllSections();
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('savedInfoArea').style.display = 'block';
  displaySavedInfo();
}

function openFeedback() {
  console.log('Opening Feedback');
  hideAllSections();
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('feedbackArea').style.display = 'block';
  displayFeedback();
}

function goBackHome() {
  console.log('Going back home');
  hideAllSections();
  document.getElementById('menu').style.display = 'grid';
  document.getElementById('map').style.display = 'block';
  clearMessages();
  stopRecording();
}

function hideAllSections() {
  document.getElementById('clickOptionArea').style.display = 'none';
  document.getElementById('volunteerArea').style.display = 'none';
  document.getElementById('savedInfoArea').style.display = 'none';
  document.getElementById('feedbackArea').style.display = 'none';
  document.getElementById('cameraArea').style.display = 'none';
}

function clearMessages() {
  document.getElementById('messagesDiv').innerHTML = '';
}

function logMessage(msg) {
  var div = document.getElementById('messagesDiv');
  var card = document.createElement('div');
  card.className = "messageCard";
  card.innerText = msg;
  div.appendChild(card);
}

/* ===== Star Rating ===== */
function selectStar(value) {
  rating = value;
  var stars = document.querySelectorAll('.starRating span');
  stars.forEach(function(s, index) {
    if (index < value) {
      s.classList.add('checked');
    } else {
      s.classList.remove('checked');
    }
  });
}

/* ===== Emergency Logic ===== */
function startEmergency() {
  document.getElementById('countdownArea').style.display = 'block';
  startCountdown();
  var optionBtns = document.querySelectorAll('#clickOptions button');
  optionBtns.forEach(function(b) {
    b.disabled = true;
  });
}

function startCountdown() {
  var count = 10;
  document.getElementById('countdown').innerText = count;
  countdownInterval = setInterval(function() {
    count--;
    document.getElementById('countdown').innerText = count;
    if (count <= 0) {
      clearInterval(countdownInterval);
      handleCountdownEnd();
    }
  }, 1000);
}

function handleCountdownEnd() {
  document.getElementById('countdownArea').style.display = 'none';
  if (volunteers.length > 0) {
    var volunteer = volunteers[currentVolunteerIndex];
    logMessage(volunteer.name + ' is on the way to protect you! (Emergency Alert)');
    saveToSavedInfo("Countdown Emergency", volunteer.name);
    currentVolunteerIndex = (currentVolunteerIndex + 1) % volunteers.length;
    startCameraAudio();
  } else {
    logMessage('Emergency Alert! No volunteers registered.');
  }
}

/* ===== Saved Info ===== */
function saveToSavedInfo(actionType, volunteerName) {
  var place = marker ? 
    marker.getLatLng().lat.toFixed(5) + ", " + marker.getLatLng().lng.toFixed(5) : 
    "Unknown Location";
  var dateTime = new Date().toLocaleString();
  var info = volunteerName + " rescued a person from '" + actionType + "' at " + place + " on " + dateTime;
  savedInfoList.push(info);
}

function displaySavedInfo() {
  var div = document.getElementById('savedInfoList');
  div.innerHTML = '';
  if (savedInfoList.length === 0) {
    div.innerHTML = '<p style="color: #666;">No saved information yet.</p>';
    return;
  }
  savedInfoList.forEach(function(info) {
    var card = document.createElement('div');
    card.className = 'dataCard';
    card.innerText = info;
    div.appendChild(card);
  });
}

/* ===== Volunteers ===== */
function displayVolunteers() {
  var div = document.getElementById('volunteerList');
  div.innerHTML = '';
  volunteers.forEach(function(v) {
    var vDiv = document.createElement('div');
    vDiv.className = "dataCard";
    vDiv.innerText = 'Name: ' + v.name + ' | Email: ' + v.email + ' | Phone: ' + v.phone + ' | ID: ' + v.id + ' | Points: ' + v.points + ' | Salary: ' + v.salary;
    div.appendChild(vDiv);
  });
}

/* ===== Feedback ===== */
function displayFeedback() {
  var div = document.getElementById('feedbackList');
  div.innerHTML = '';
  if (feedbackList.length === 0) {
    div.innerHTML = '<p style="color: #666;">No feedback yet.</p>';
    return;
  }
  feedbackList.forEach(function(fb) {
    var card = document.createElement('div');
    card.className = 'dataCard';
    var starDisplay = '⭐'.repeat(fb.rating);
    card.innerText = fb.feedback + ' | Rating: ' + starDisplay;
    div.appendChild(card);
  });
}

/* ===== Camera ===== */
function startCameraAudio() {
  navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: "user" } })
    .then(function(stream) {
      mediaStream = stream;
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.start();
      audioChunks = [];

      var videoPreview = document.getElementById('videoPreview');
      videoPreview.srcObject = stream;
      videoPreview.style.display = 'none';

      logMessage("Recording started silently. Say 'stop' to end recording.");

      mediaRecorder.ondataavailable = function(e) {
        audioChunks.push(e.data);
      };

      mediaRecorder.onstop = function() {
        var blob = new Blob(audioChunks, { type: 'video/mp4' });
        var url = URL.createObjectURL(blob);
        
        var videoList = document.getElementById('cameraList');
        var videoContainer = document.createElement('div');
        videoContainer.style.marginBottom = '15px';
        
        var vid = document.createElement('video');
        vid.src = url;
        vid.controls = true;
        vid.style.width = '100%';
        vid.style.borderRadius = '10px';
        
        var timestamp = document.createElement('p');
        timestamp.textContent = 'Recorded: ' + new Date().toLocaleString();
        timestamp.style.color = '#aaa';
        timestamp.style.fontSize = '0.9rem';
        timestamp.style.marginTop = '5px';
        
        videoContainer.appendChild(vid);
        videoContainer.appendChild(timestamp);
        videoList.appendChild(videoContainer);
        
        logMessage("Recording saved to Camera Captures!");
        
        if (mediaStream) {
          mediaStream.getTracks().forEach(function(track) {
            track.stop();
          });
        }
      };
    })
    .catch(function(err) {
      console.error(err);
      logMessage("Unable to access camera/audio. Please check permissions.");
    });
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  }
  var videoPreview = document.getElementById('videoPreview');
  videoPreview.style.display = 'none';
  if (videoPreview.srcObject) {
    videoPreview.srcObject.getTracks().forEach(function(track) {
      track.stop();
    });
    videoPreview.srcObject = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach(function(track) {
      track.stop();
    });
    mediaStream = null;
  }
}

/* ===== Event Listeners ===== */
window.onload = function() {
  console.log('Window loaded, setting up...');
  
  // Initialize map
  initMap();
  
  // Display initial data
  displayVolunteers();
  displaySavedInfo();
  displayFeedback();
  // ===== Voice Recognition for "Stop" =====
recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.continuous = true;
recognition.lang = 'en-US';

recognition.onresult = function(event) {
    const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
    console.log("Heard:", transcript); // Debug

    if(transcript.includes("stop")) {
        // Stop camera/audio recording
        stopRecording();

        // Stop countdown if it exists (for countdown emergency)
        if(countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
            document.getElementById('countdownArea').style.display = 'none';
        }

        // Hide double-tap options if visible
        document.getElementById('clickOptions').style.display = 'none';

        // Feedback to user
        logMessage("Recording stopped via voice command!");
    }
};


recognition.start();

  // Tap Here Button
  document.getElementById('tapHereBtn').onclick = function() {
    tapCount++;
    if (tapCount === 1) {
      tapTimer = setTimeout(function() {
        document.getElementById('clickOptions').style.display = 'block';
        tapCount = 0;
      }, 300);
    } else if (tapCount === 2) {
      clearTimeout(tapTimer);
      // Double tap action
      if (volunteers.length > 0) {
        var volunteer = volunteers[currentVolunteerIndex];
        logMessage(volunteer.name + ' is on the way to protect you! (Double Tap Emergency)');
        saveToSavedInfo("Double Tap Emergency", volunteer.name);
        currentVolunteerIndex = (currentVolunteerIndex + 1) % volunteers.length;
        startCameraAudio();
      }
      tapCount = 0;
    }
  };
  
  // Safe Button
  document.getElementById('safeBtn').onclick = function() {
    clearInterval(countdownInterval);
    stopRecording();
    document.getElementById('countdownArea').style.display = 'none';
    document.getElementById('clickOptions').style.display = 'none';
    logMessage("User is Safe. Emergency Cancelled.");
    var optionBtns = document.querySelectorAll('#clickOptions button');
    optionBtns.forEach(function(btn) {
      btn.disabled = false;
    });
  };
  
  // Send Now Button
  document.getElementById('sendNowBtn').onclick = function() {
    clearInterval(countdownInterval);
    handleCountdownEnd();
  };
  
  // Save Volunteer Button
  document.getElementById('saveVolunteerBtn').onclick = function() {
    var name = document.getElementById('volName').value;
    var email = document.getElementById('volEmail').value;
    var phone = document.getElementById('volPhone').value;
    var id = document.getElementById('volID').value;

    if (name && email && phone && id) {
      volunteers.push({ name: name, email: email, phone: phone, id: id, points: 0, salary: 0 });
      document.getElementById('volName').value = '';
      document.getElementById('volEmail').value = '';
      document.getElementById('volPhone').value = '';
      document.getElementById('volID').value = '';
      displayVolunteers();
      alert('Volunteer registered successfully!');
    } else {
      alert('Please fill all volunteer fields');
    }
  };
  
  // Save Feedback Button
  document.getElementById('saveFeedbackBtn').onclick = function() {
    var val = document.getElementById('feedbackInput').value;
    if (val.trim() === '') {
      alert('Please enter feedback');
      return;
    }
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }
    feedbackList.push({ feedback: val, rating: parseInt(rating) });
    alert('Feedback Submitted: ' + rating + ' Stars');
    document.getElementById('feedbackInput').value = '';
    rating = 0;
    var stars = document.querySelectorAll('.starRating span');
    stars.forEach(function(s) {
      s.classList.remove('checked');
    });
    displayFeedback();
  };
  
  console.log('✅ All setup complete!');
};

console.log('Script.js loaded!');