let recorder = null;
let chunks = [];
let isRecording = false;

//get YT video and controls
function getVideo() {
    const video = document.querySelector("video");
    const controls = document.querySelector(".ytp-right-controls");

    //inject record button
    if(video && controls) {
        injectButton(video, controls);
    }
}

//inject record button into YT controls
function injectButton(video, controls) { 
    //avoid multiple buttons
    if(document.getElementById("yt-record-btn")) return;

    const btn = document.createElement("button");
    btn.id = "yt-record-btn";
    btn.textContent = "Record";

    btn.onclick = () => {
        if (!isRecording) {
            tryDirectRecording(video, btn);
        } else {
            stopRecording(btn);
        }
    };

    controls.prepend(btn);
}

//try to record directly from video element
function tryDirectRecording(video, btn) {
    try {
        //get audio and video streams
        const audioContext = new AudioContext();
        const videoStream = video.captureStream();

        const source = audioContext.createMediaElementSource(video);
        const destination = audioContext.createMediaStreamDestination();
        source.connect(destination);
        source.connect(audioContext.destination);

        const combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...destination.stream.getAudioTracks()
        ]);

        recorder = new MediaRecorder(combinedStream);
        chunks = [];

        recorder.ondataavailable = e => {
            if (e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
            //use tab recording if direct recording fails
            if (chunks.length === 0) {
                fallbackToTabRecording();
                return;
            }

            const blob = new Blob(chunks, { type: "video/webm" });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement("a");
            a.href = url;
            a.download = "youtube-recording.webm";
            a.click();
        };

        //start recording
        recorder.start();
        isRecording = true;
        btn.textContent = "Stop";
        btn.classList.add("recording");
    } catch (err) {
        console.error("Direct recording failed, falling back to tab recording: ", err);
        fallbackToTabRecording();
    }
}

//stop direct recording
function stopRecording(btn) {
    if (recorder && isRecording) {
        recorder.stop();
        isRecording = false;
        btn.textContent = "Record";
        btn.classList.remove("recording");
    }
}

//fallback to tab recording (ask background to record tab)
function fallbackToTabRecording() {
    alert("Direct capture blocked. Switching to tab recording...");
    browser.runtime.sendMessage({
        action: "start-tab-recording"
    });
}

//YT dynamic page fix
const observer = new MutationObserver(getVideo);
observer.observe(document.body, { childList: true, subtree: true });

getVideo();