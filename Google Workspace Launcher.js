ObjC.import('Cocoa');
ObjC.import('AppKit');

var app = Application.currentApplication();
app.includeStandardAdditions = true;

var appKit = $.NSApplication.sharedApplication;
appKit.setActivationPolicy($.NSApplicationActivationPolicyRegular);

var services = [
    { name: 'Gmail', url: 'https://mail.google.com/', artwork: 'gmail.jpg' },
    { name: 'Drive', url: 'https://drive.google.com/', artwork: 'drive.jpg' },
    { name: 'Docs', url: 'https://docs.google.com/document/', artwork: 'docs.jpg' },
    { name: 'Sheets', url: 'https://docs.google.com/spreadsheets/', artwork: 'sheets.jpg' },
    { name: 'Slides', url: 'https://docs.google.com/presentation/', artwork: 'slides.jpg' },
    { name: 'Calendar', url: 'https://calendar.google.com/', artwork: 'calendar.jpg' },
    { name: 'Meet', url: 'https://meet.google.com/', artwork: 'meet.jpg' },
    { name: 'Classroom', url: 'https://classroom.google.com/', artwork: 'classroom.jpg' },
    { name: 'Keep', url: 'https://keep.google.com/', artwork: 'keep.jpg' },
    { name: 'Chat', url: 'https://chat.google.com/', artwork: 'chat.jpg' },
    { name: 'Photos', url: 'https://photos.google.com/', artwork: 'photos.jpg' },
    { name: 'Maps', url: 'https://maps.google.com/', artwork: 'maps.jpg' }
];

function showAlert(title, message) {
    app.displayAlert(title, { message: message });
}

function openWebsite(url) {
    var parsedURL = $.NSURL.URLWithString(url);
    var scheme = parsedURL ? ObjC.unwrap(parsedURL.scheme) : '';
    if (!scheme || scheme.toLowerCase() !== 'https') {
        showAlert('Invalid website address', 'The Google service address is invalid.');
        return;
    }
    if (!$.NSWorkspace.sharedWorkspace.openURL(parsedURL)) {
        showAlert('Could not open website', 'The Google service could not be opened.');
    }
}

function GoogleLauncherAction() {
    if (!$.GoogleLauncherAction) {
        ObjC.registerSubclass({
            name: 'GoogleLauncherAction',
            methods: {
                'serviceSelected:': {
                    types: ['void', ['id']],
                    implementation: function (sender) {
                        var index = Number(sender.tag);
                        if (index >= 0 && index < services.length) {
                            openWebsite(services[index].url);
                        }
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
    return $.GoogleLauncherAction.alloc.init;
}

var windowRect = $.NSMakeRect(0, 0, 1080, 790);
var styleMask = $.NSWindowStyleMaskTitled | $.NSWindowStyleMaskClosable | $.NSWindowStyleMaskMiniaturizable | $.NSWindowStyleMaskResizable;
var window = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer(
    windowRect,
    styleMask,
    $.NSBackingStoreBuffered,
    false
);
window.setTitle('Google Workspace');
window.setMinSize($.NSMakeSize(1000, 700));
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
    var imagePath = resourceDirectory + '/GoogleWorkspaceArtwork/' + artworkName;
    var image = $.NSImage.alloc.initWithContentsOfFile(imagePath);
    if (image) imageView.setImage(image);
    parent.addSubview(imageView);
    return imageView;
}

var resourceDirectory = ObjC.unwrap($.NSBundle.mainBundle.resourcePath);
var hero = makePanel(
    content,
    $.NSMakeRect(40, 680, 1000, 88),
    $.NSColor.colorWithCalibratedRedGreenBlueAlpha(0.08, 0.21, 0.39, 1),
    22
);
hero.addSubview(makeLabel(
    'GOOGLE WORKSPACE',
    $.NSMakeRect(26, 47, 430, 25),
    20,
    true,
    $.NSColor.whiteColor
));
hero.addSubview(makeLabel(
    'Your tools, one click away',
    $.NSMakeRect(27, 21, 430, 19),
    13,
    false,
    $.NSColor.colorWithCalibratedRedGreenBlueAlpha(0.82, 0.89, 0.98, 1)
));

[
    'gmail.jpg',
    'drive.jpg',
    'sheets.jpg',
    'classroom.jpg'
].forEach(function (artworkName, index) {
    var slot = makePanel(
        hero,
        $.NSMakeRect(680 + index * 78, 10, 68, 68),
        $.NSColor.whiteColor,
        15
    );
    makeArtworkView(slot, artworkName, $.NSMakeRect(4, 4, 60, 60), 12);
});

var columns = 4;
var rows = Math.ceil(services.length / columns);
var tileWidth = 220;
var tileHeight = 176;
var imageSize = 158;
var gapX = 24;
var gapY = 14;
var gridWidth = columns * tileWidth + (columns - 1) * gapX;
var gridHeight = rows * tileHeight + (rows - 1) * gapY;
var startX = (1080 - gridWidth) / 2;
var startY = 80;
var action = GoogleLauncherAction();

services.forEach(function (service, index) {
    var column = index % columns;
    var row = Math.floor(index / columns);
    var x = startX + column * (tileWidth + gapX);
    var y = startY + (rows - 1 - row) * (tileHeight + gapY);
    var tile = makePanel(
        content,
        $.NSMakeRect(x, y, tileWidth, tileHeight),
        $.NSColor.controlBackgroundColor,
        22
    );
    makeArtworkView(
        tile,
        service.artwork,
        $.NSMakeRect((tileWidth - imageSize) / 2, (tileHeight - imageSize) / 2, imageSize, imageSize),
        20
    );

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

var delegate = GoogleLauncherAction();
window.setDelegate(delegate);
window.center;
window.makeKeyAndOrderFront(null);
appKit.activateIgnoringOtherApps(true);

function idle() {
    return 30;
}
