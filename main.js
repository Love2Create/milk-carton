import * as ENGINE from './engine';
import TestScene from "./custom/TestScene";
import gsap from 'gsap';
import PymManager from './custom/PymManager';


const appElement = document.querySelector('#app');
const testScene = new TestScene(appElement);
PymManager.getInstance('milk-carton');

let dragging = false;
let offset = 0;
let value = testScene.testCon.rotation;
let didDrag = false;
let element = document.querySelector("#overlay");

function down(e){
    didDrag = true;
    dragging = true;
    element.style.pointerEvents = "none";
    const {x, y} = ENGINE.processPointerEvent(e);
    offset = x - value;
    document.querySelector("#pointerImage").style.display = 'none';
};

function move(e){
    if (!dragging) {
        return;
    }
    const { x, y } = ENGINE.processPointerEvent(e);
    value = x - offset;
    testScene.testCon.rotation = value;
    console.log('rotation', testScene.testCon.rotation);
}

function up () {
    element.style.pointerEvents = "all";
    dragging = false;
}

appElement.querySelector('canvas').addEventListener("mousedown", down);
appElement.querySelector('canvas').addEventListener("mousemove", move);
appElement.querySelector('canvas').addEventListener("mouseup", up);
window.addEventListener("mouseup", up);
appElement.querySelector('canvas').addEventListener("touchstart", down);
appElement.querySelector('canvas').addEventListener("touchmove", move);
appElement.querySelector('canvas').addEventListener("touchend", up);
window.addEventListener("touchend", up);

document.querySelector("#pointerImage").innerHTML = `<img alt="pointer" src="${ENGINE.resorcesRoot}Hand_03.svg" />`;
document.querySelector("#pointerImage").style.transform = `translateX(-${testScene.testCon.rotation}px)`;

const scaleFactor = .38;

const markers = [
    {
        x: 0.125 * scaleFactor,
        y: 7.4 * scaleFactor,
        z: 0.05 * scaleFactor,
        headline: 'Pasture-raised',
        text: 'Our cows graze on lush, organic grass.',
        overlay: element,
    },
    {
        x: 1.5 * scaleFactor,
        y: 1.2 * scaleFactor,
        z: -1 * scaleFactor,
        headline: 'Exceptional Care',
        text: 'We treat our cows with love and respect.',
        overlay: element,
    },
    {
        x: 0.9 * scaleFactor,
        y: 4.7 * scaleFactor,
        z: 1.5 * scaleFactor,
        headline: 'Positive Impact',
        text: 'Your purchase makes a difference for family farms and the earth!',
        overlay: element,
    },
    {
        x: 1.2 * scaleFactor,
        y: 1.8 * scaleFactor,
        z: 1.5 * scaleFactor,
        headline: 'Fresh Air and Sunshine',
        text: 'Our cows get lots of both.',
        overlay: element,
    },
    {
        x: -1.65 * scaleFactor,
        y: 2.72 * scaleFactor,
        z: -1.1 * scaleFactor,
        headline: 'Always Organic',
        text: 'Because some things are better left out.',
        overlay: element,
    },
    {
        x: -1.25 * scaleFactor,
        y: 3.45 * scaleFactor,
        z: 0.45 * scaleFactor,
        headline: 'Quality Checked',
        text: 'A lot of care goes into every drop.',
        overlay: element,
    },
];

markers.map((item, index) => ({ ...item, id: `maker${index}` })).forEach(item => {
    testScene.testCon.addMarker(item);
});

function movePointerImage(duration = 1){
    if (!didDrag) {
        document.querySelector("#pointerImage").style.opacity = '1';   
    }
    const pos = {x: testScene.testCon.rotation};
    const part1 = testScene.testCon.rotation + 50;
    const part2 = testScene.testCon.rotation;
    const autoSpeed = duration;
    gsap.to(pos, { 
        duration: autoSpeed, 
        x: part1, 
        onUpdate: () => { 
            if (didDrag) {
                return;
            }
            document.querySelector("#pointerImage").style.marginLeft = `${pos.x}px`;
            testScene.testCon.rotation = pos.x;
        },
        onComplete: () => {
            gsap.to(pos, { 
                duration: autoSpeed,
                x: part2, 
                onUpdate: () => {
                    if (didDrag) {
                        return;
                    }
                    document.querySelector("#pointerImage").style.marginLeft = `${pos.x}px`;
                    testScene.testCon.rotation = pos.x;
                },
            })
        }
    })
}

function checkRatio() {
    if (!appElement.querySelector('canvas')) {
        return;
    }
    const canvasBounds = appElement.querySelector('canvas').getBoundingClientRect();
    const aspectRatio = canvasBounds.width / canvasBounds.height;
    
    if (aspectRatio > 0.73) {
        appElement.classList.add('is-small');
        appElement.classList.remove('is-big');
    }
    else {
        appElement.classList.remove('is-small');
        appElement.classList.add('is-big');
    }
}

async function manageRatio() {
    await new Promise(resolve => setTimeout(resolve, 100));
    checkRatio();
    manageRatio();
}

// movePointerImage(.000001);

const observer = new IntersectionObserver(
    (entries, obs) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                setTimeout(()=>{movePointerImage()}, 500);
                // obs.unobserve(entry.target); // Stop watching once triggered
            }
        }
    },
    {
        root: document, // null = viewport
        rootMargin: '0px 0px 100px 0px', // Trigger 100px before entering
        threshold: 0.25, // Trigger at 25% visibility
    }
);


// observer.observe(document.querySelector("#pointerImage img"));

PymManager.getInstance().pymOnIncomingMessage((message)=>{
    if (message === "rotate"){
        movePointerImage();
    }
});

manageRatio();


