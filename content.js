let recorder = null;
let chunks = [];
let isRecording = false;

//get YT video
function getVideo() {
    const video = document.querySelector("video");

    //inject record button
    if(video) {
        injectButton(video);
    }
}

//inject record button under YT video
function injectButton(video) { 
    //avoid multiple buttons
    if(document.getElementById("yt-record-btn")) return;

    //get the container with the Like/Share/Save/etc. buttons under a YT video
    const menu = document.querySelector("#top-level-buttons-computed");
    if (!menu) return;

    //create button with svg icon
    const btn = document.createElement("button");
    btn.id = "yt-record-btn";
    
    const wrapper = document.createElement("span");
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "center";
    wrapper.style.gap = "6px";

    const label = document.createElement("span");
    label.textContent = "Record";

    const icon = createRecordIcon("white");

    wrapper.appendChild(icon);
    wrapper.appendChild(label);
    btn.appendChild(wrapper);

    //record video when button is clicked
    btn.onclick = () => {
        console.log("Button clicked");

        if (!isRecording) {
            tryDirectRecording(video, btn);
        } else {
            stopRecording(btn);
        }
    };

    menu.appendChild(btn);
}

//try to record directly from video element
function tryDirectRecording(video, btn) {
    try {
        console.log("Starting recording...");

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
            console.log("Data chuck: ", e.data.size);
            if (e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
            console.log("Recording stopped. Chunks: ", chunks.length);

            //use tab recording if direct recording fails
            if (chunks.length === 0) {
                console.log("No data. Falling back.");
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
        setRecordingState(btn, true);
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
        setRecordingState(btn, false);
    }
}

//fallback to tab recording (ask background to record tab)
function fallbackToTabRecording() {
    alert("Direct capture blocked. Switching to tab recording...");
    browser.runtime.sendMessage({
        action: "start-tab-recording"
    });
}

//modify svg icons based on recording state
function setRecordingState(btn, isRecording) {
    const svg = btn.querySelector("svg circle");
    const text = btn.querySelector("span span");

    if (!svg || !text) return;

    if (isRecording) {
        svg.setAttribute("fill", "black");
        text.textContent = "Stop";
    } else {
        svg.setAttribute("fill", "white");
        text.textContent = "Record";
    }
}

//YT dynamic page fix
const observer = new MutationObserver(getVideo);
observer.observe(document.body, { childList: true, subtree: true });

getVideo();

//recording icon
function createRecordIcon(color = "white") {
    const svgNS = "https://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("viewBox", "0 0 24 24");

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "8");
    circle.setAttribute("fill", color);

    svg.appendChild(circle);

    return svg;
}