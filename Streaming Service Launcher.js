ObjC.import('Cocoa');
ObjC.import('AppKit');

var app = Application.currentApplication();
app.includeStandardAdditions = true;

var appKit = $.NSApplication.sharedApplication;
appKit.setActivationPolicy($.NSApplicationActivationPolicyRegular);

var services = [
    { name: 'Netflix', url: 'https://www.netflix.com', artwork: 'netflix.jpg' },
    { name: 'Prime Video', url: 'https://www.primevideo.com', artwork: 'primevideo.jpg' },
    { name: 'Disney+', url: 'https://www.disneyplus.com', artwork: 'disneyplus.jpg' },
    { name: 'Max', url: 'https://www.max.com', artwork: 'max.jpg' },
    { name: 'Hulu', url: 'https://www.hulu.com', artwork: 'hulu.jpg' },
    { name: 'Apple TV+', url: 'https://tv.apple.com', artwork: 'appletv.jpg' },
    { name: 'Paramount+', url: 'https://www.paramountplus.com', artwork: 'paramount.jpg' },
    { name: 'Peacock', url: 'https://www.peacocktv.com', artwork: 'peacock.jpg' },
    { name: 'YouTube', url: 'https://www.youtube.com', artwork: 'youtube.jpg' },
    { name: 'YouTube TV', url: 'https://tv.youtube.com', artwork: 'youtubetv.jpg' },
    { name: 'Crunchyroll', url: 'https://www.crunchyroll.com', artwork: 'crunchyroll.jpg' },
    { name: 'Spotify', url: 'https://open.spotify.com', artwork: 'spotify.jpg' },
    { name: 'Twitch', url: 'https://www.twitch.tv', artwork: 'twitch.jpg' }
];

function showAlert(title, message) {
    app.displayAlert(title, { message: message });
}

function openWebsite(url) {
    var parsedURL = $.NSURL.URLWithString(url);
    var scheme = parsedURL ? ObjC.unwrap(parsedURL.scheme) : '';
    if (!scheme || scheme.toLowerCase() !== 'https') {
        showAlert('Invalid website address', 'Please enter a valid HTTPS address.');
        return;
    }
    if (!$.NSWorkspace.sharedWorkspace.openURL(parsedURL)) {
        showAlert('Could not open website', 'The website could not be opened.');
    }
}

function LauncherAction() {
    if (!$.LauncherAction) {
        ObjC.registerSubclass({
            name: 'LauncherAction',
            methods: {
                'serviceSelected:': {
                    types: ['void', ['id']],
                    implementation: function (sender) {
                        var index = Number(sender.tag);
                        if (index < services.length) {
                            openWebsite(services[index].url);
                            return;
                        }

                        var result;
                        try {
                            result = app.displayDialog('Enter a secure website address:', {
                                defaultAnswer: 'https://',
                                buttons: ['Cancel', 'Open'],
                                defaultButton: 'Open',
                                cancelButton: 'Cancel'
                            });
                        } catch (error) {
                            if (error.errorNumber === -128) return;
                            throw error;
                        }
                        openWebsite(result.textReturned);
                    }
                },
                'windowWillClose:': {
                    types: ['void', ['id']],
                    implementation: function () {
                        appKit.terminate(null);
                    }
                }
            }
        });
    }
    return $.LauncherAction.alloc.init;
}

var windowRect = $.NSMakeRect(0, 0, 1080, 790);
var styleMask = $.NSWindowStyleMaskTitled | $.NSWindowStyleMaskClosable | $.NSWindowStyleMaskMiniaturizable | $.NSWindowStyleMaskResizable;
var window = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer(
    windowRect,
    styleMask,
    $.NSBackingStoreBuffered,
    false
);
window.setTitle('Streaming Services');
window.setMinSize($.NSMakeSize(900, 700));
window.setReleasedWhenClosed(false);

var content = window.contentView;
content.setWantsLayer(true);
content.layer.setBackgroundColor($.NSColor.windowBackgroundColor.CGColor);

function makePanel(parent, frame, backgroundColor, cornerRadius) {
    var panel = $.NSView.alloc.initWithFrame(frame);
    panel.setWantsLayer(true);
    panel.layer.setBackgroundColor(backgroundColor.CGColor);
    panel.layer.setCornerRadius(cornerRadius);
    panel.layer.setMasksToBounds(true);
    parent.addSubview(panel);
    return panel;
}

function makeLabel(text, frame, fontSize, bold, color) {
    var label = $.NSTextField.alloc.initWithFrame(frame);
    label.setStringValue(text);
    label.setEditable(false);
    label.setSelectable(false);
    label.setBordered(false);
    label.setDrawsBackground(false);
    label.setFont(bold ? $.NSFont.boldSystemFontOfSize(fontSize) : $.NSFont.systemFontOfSize(fontSize));
    label.setTextColor(color);
    return label;
}

function makeArtworkView(parent, artworkName, frame, cornerRadius) {
    var imageView = $.NSImageView.alloc.initWithFrame(frame);
    imageView.setImageScaling($.NSImageScaleProportionallyUpOrDown);
    imageView.setImageAlignment($.NSImageAlignCenter);
    imageView.setImageFrameStyle($.NSImageFrameNone);
    imageView.setWantsLayer(true);
    imageView.layer.setCornerRadius(cornerRadius);
    imageView.layer.setMasksToBounds(true);
    var imagePath = resourceDirectory + '/ServiceArtwork/' + artworkName;
    var image = $.NSImage.alloc.initWithContentsOfFile(imagePath);
    if (image) imageView.setImage(image);
    parent.addSubview(imageView);
    return imageView;
}

var resourceDirectory = ObjC.unwrap($.NSBundle.mainBundle.resourcePath);
var hero = makePanel(
    content,
    $.NSMakeRect(40, 680, 1000, 88),
    $.NSColor.colorWithCalibratedRedGreenBlueAlpha(0.12, 0.06, 0.18, 1),
    22
);
hero.addSubview(makeLabel(
    'STREAMING',
    $.NSMakeRect(26, 47, 430, 25),
    20,
    true,
    $.NSColor.whiteColor
));
hero.addSubview(makeLabel(
    'Your services, one click away',
    $.NSMakeRect(27, 21, 430, 19),
    13,
    false,
    $.NSColor.colorWithCalibratedRedGreenBlueAlpha(0.82, 0.79, 0.87, 1)
));

[
    'netflix.jpg',
    'disneyplus.jpg',
    'primevideo.jpg',
    'max.jpg'
].forEach(function (artworkName, index) {
    var slot = makePanel(
        hero,
        $.NSMakeRect(680 + index * 78, 10, 68, 68),
        $.NSColor.whiteColor,
        15
    );
    makeArtworkView(slot, artworkName, $.NSMakeRect(4, 4, 60, 60), 12);
});

var action = LauncherAction();
var columns = 4;
var tileWidth = 210;
var tileHeight = 154;
var imageSize = 142;
var gapX = 18;
var gapY = 8;
var gridWidth = columns * tileWidth + (columns - 1) * gapX;
var startX = (1080 - gridWidth) / 2;
var startY = 22;

services.concat([{ name: 'Other website...', url: null, artwork: null }]).forEach(function (service, index) {
    var column = index % columns;
    var row = Math.floor(index / columns);
    var x = startX + column * (tileWidth + gapX);
    var y = startY + (3 - row) * (tileHeight + gapY);
    var tile = makePanel(
        content,
        $.NSMakeRect(x, y, tileWidth, tileHeight),
        $.NSColor.controlBackgroundColor,
        22
    );

    if (service.artwork) {
        makeArtworkView(
            tile,
            service.artwork,
            $.NSMakeRect((tileWidth - imageSize) / 2, (tileHeight - imageSize) / 2, imageSize, imageSize),
            20
        );
    } else {
        var plus = $.NSImage.imageWithSystemSymbolNameAccessibilityDescription('plus.circle.fill', 'Add a website');
        if (plus) {
            var plusView = $.NSImageView.alloc.initWithFrame($.NSMakeRect(48, 34, 74, 74));
            plusView.setImage(plus);
            plusView.setImageScaling($.NSImageScaleProportionallyUpOrDown);
            tile.addSubview(plusView);
        }
    }

    var button = $.NSButton.alloc.initWithFrame($.NSMakeRect(0, 0, tileWidth, tileHeight));
    button.setTitle('');
    button.setBordered(false);
    button.setTransparent(true);
    button.setTag(index);
    button.setTarget(action);
    button.setAction('serviceSelected:');
    button.setAccessibilityLabel(service.name);
    button.setToolTip(service.name);

    tile.addSubview(button);
});

var delegate = LauncherAction();
window.setDelegate(delegate);
window.center;
window.makeKeyAndOrderFront(null);
appKit.activateIgnoringOtherApps(true);

function idle() {
    return 30;
}
