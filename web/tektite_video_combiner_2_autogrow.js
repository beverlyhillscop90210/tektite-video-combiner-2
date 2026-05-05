import { app } from "../../../scripts/app.js";

const TARGET_CLASS = "TektiteVideoCombiner2";
const GROUP = { prefix: "clip", type: "*", min: 1, max: 64 };

function getInput(node, name) {
    return node.inputs?.find((input) => input.name === name);
}

function isConnected(input) {
    return input?.link != null;
}

function hideInput(node, inputName) {
    if (!node.inputs) return false;
    const index = node.inputs.findIndex((input) => input.name === inputName);
    if (index === -1) return false;
    const input = node.inputs[index];
    if (isConnected(input)) return false;

    if (!node._tektiteHiddenInputs) node._tektiteHiddenInputs = {};
    input._tektiteOrder = node._tektiteInputOrder?.[inputName];
    node._tektiteHiddenInputs[inputName] = input;
    node.inputs.splice(index, 1);
    return true;
}

function showInput(node, inputName, type) {
    const hiddenMap = node._tektiteHiddenInputs;
    const hidden = hiddenMap?.[inputName];

    if (hidden) {
        const orderMap = node._tektiteInputOrder || {};
        const targetOrder = Number.isInteger(hidden._tektiteOrder)
            ? hidden._tektiteOrder
            : orderMap[inputName];

        let index = node.inputs.length;
        if (Number.isInteger(targetOrder)) {
            for (let i = 0; i < node.inputs.length; i++) {
                const inputOrder = orderMap[node.inputs[i].name];
                if (Number.isInteger(inputOrder) && inputOrder > targetOrder) {
                    index = i;
                    break;
                }
            }
        }

        node.inputs.splice(index, 0, hidden);
        delete hiddenMap[inputName];
        return true;
    }

    if (getInput(node, inputName)) return false;
    node.addInput(inputName, type);
    return true;
}

function stabilizeNode(node) {
    let highestConnected = 0;
    for (let i = 1; i <= GROUP.max; i++) {
        const slot = getInput(node, `${GROUP.prefix}${i}`);
        if (slot && isConnected(slot)) highestConnected = i;
    }

    const targetVisible = Math.max(GROUP.min, Math.min(GROUP.max, highestConnected + 1));

    let changed = false;
    for (let i = 1; i <= GROUP.max; i++) {
        const inputName = `${GROUP.prefix}${i}`;
        if (i <= targetVisible) changed = showInput(node, inputName, GROUP.type) || changed;
        else changed = hideInput(node, inputName) || changed;
    }

    if (!changed) return;
    const size = node.computeSize();
    node.setSize([node.size[0], size[1]]);
    node.setDirtyCanvas(true, true);
    app.graph?.setDirtyCanvas(true, true);
    app.canvas?.setDirty(true, true);
}

function patchNode(node) {
    if (node._tektiteAutogrowPatched) return;
    node._tektiteAutogrowPatched = true;

    node._tektiteInputOrder = {};
    if (node.inputs) {
        for (let i = 0; i < node.inputs.length; i++) {
            node._tektiteInputOrder[node.inputs[i].name] = i;
        }
    }

    const onConnectionsChange = node.onConnectionsChange;
    node.onConnectionsChange = function () {
        const result = onConnectionsChange?.apply(this, arguments);
        stabilizeNode(this);
        return result;
    };

    const onConfigure = node.onConfigure;
    node.onConfigure = function () {
        const result = onConfigure?.apply(this, arguments);
        setTimeout(() => stabilizeNode(this), 0);
        return result;
    };

    setTimeout(() => stabilizeNode(node), 0);
}

app.registerExtension({
    name: "tektite.video.combiner.v2.autogrow",
    async nodeCreated(node) {
        if (node.comfyClass !== TARGET_CLASS) return;
        patchNode(node);
    },
});
