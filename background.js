let recorder;
let chunks = [];

//ask background to start recording the tab
browser.runtime.onMessage.addListener(async (msg) => {
    if (msg.action === "start-tab-recording"){
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            });

            recorder = new MediaRecorder(stream);
            chunks = [];

            recorder.ondataavailable = e => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            //download recording when stopped
            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: "video/webm" });
                const url = URL.createObjectURL(blob);

                browser.downloads.download({
                    url: url,
                    filename: "youtube-tab-recording.webm"
                });
            };

            recorder.start();

            //stop recording when video ends
            stream.getTracks().forEach(track => {
                track.onended = () => recorder.stop();
            });

        } catch (err) {
            console.error("Tab recording failed: ", err);
        }
    }
});