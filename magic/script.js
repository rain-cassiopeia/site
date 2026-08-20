//the screen origin can be represented in window coordinates by inverting the screen coordinates of the window
const calib = { seen: false, dx: 0, dy: 0 };
addEventListener("mousemove", e => {
    calib.dx = e.screenX - e.clientX - window.screenX;
    calib.dy = e.screenY - e.clientY - window.screenY;
    calib.seen = true;
}, { passive: true });

function origin() {
    if (window.mozInnerScreenX !== undefined)
        return [window.mozInnerScreenX, window.mozInnerScreenY];
    if (calib.seen)
        return [window.screenX + calib.dx, window.screenY + calib.dy];
    return [window.screenX, window.screenY + (window.outerHeight - window.innerHeight)];
}

function tick() {
    const [sx, sy] = origin();

    loc_x = sx + window.innerWidth/2;
    loc_y = sy + window.innerHeight/2;
    marco(loc_x, loc_y);

    ctx.clearRect(0,0,c.width,c.height);
    ctx.beginPath();

    Object.values(Dict).forEach(i => {
        ctx.moveTo(window.innerWidth/2, window.innerHeight/2);
        ctx.lineTo(i[0] - sx, i[1] - sy);
        Object.values(Dict).forEach(j => {
            ctx.moveTo(i[0] - sx, i[1] - sy);
            ctx.lineTo(j[0] - sx, j[1] - sy);
        });
    });
    ctx.stroke();
}

var c = document.getElementById("c");
c.width = window.outerWidth;
c.height = window.outerHeight;

var ctx = c.getContext("2d");
ctx.shadowColor = "white";
ctx.shadowBlur = 15;
ctx.lineWidth = 3;
ctx.lineCap = "round";
ctx.strokeStyle = "#caa5d3"

const Dict = {};

const channel = new BroadcastChannel("a_magical_think_i_do_not_fully_understand");

if (!self.id) self.id = "win-" + Math.floor(Math.random()*10000);

function marco(loc_x, loc_y) {
    channel.postMessage({
        sender: self.id || "(anon window)",
        loc_x,
        loc_y
    });
}

channel.onmessage = (event) => {
    const { sender, loc_x, loc_y } = event.data;
    Dict[sender] = [loc_x, loc_y];
};

const intervalId = setInterval(tick, 15);
