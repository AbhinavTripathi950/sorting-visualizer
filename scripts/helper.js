"use strict";
class Helper {
    constructor(time, list = [], metricsContainer = null) {
        this.time = parseInt(400/time);
        this.list = list;
        this.metricsContainer = metricsContainer;
        this.comparisonCount = 0;
        this.swapCount = 0;
    }

    mark = async (index) => {
        this.list[index].setAttribute("class", "cell current");
    }

    markSpl = async (index) => {
        this.list[index].setAttribute("class", "cell min");
    }

    unmark = async (index) => {
        this.list[index].setAttribute("class", "cell");
    }
    
    pause = async() => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve();
            }, this.time);
        });
    }

    compare = async (index1, index2) => {
        await this.pause();
        // Track comparison
        this.comparisonCount++;
        this.updateComparisonMetrics();
        
        if (window.updateMetrics) {
            window.updateMetrics.incrementComparisons();
        }
        
        let value1 = Number(this.list[index1].getAttribute("value"));
        let value2 = Number(this.list[index2].getAttribute("value"));
        if(value1 > value2) {
            return true;
        }
        return false;
    }

    swap = async (index1, index2) => {
        await this.pause();
        // Track swap
        this.swapCount++;
        this.updateComparisonMetrics();
        
        if (window.updateMetrics) {
            window.updateMetrics.incrementSwaps();
        }
        
        let value1 = this.list[index1].getAttribute("value");
        let value2 = this.list[index2].getAttribute("value");
        this.list[index1].setAttribute("value", value2);
        this.list[index1].style.height = `${3.8*value2}px`;
        this.list[index2].setAttribute("value", value1);
        this.list[index2].style.height = `${3.8*value1}px`;
    }

    updateComparisonMetrics = () => {
        if (this.metricsContainer) {
            const metricsNode = document.getElementById(this.metricsContainer);
            if (metricsNode) {
                metricsNode.innerHTML = `
                    <span>Comparisons: ${this.comparisonCount}</span>
                    <span>Swaps: ${this.swapCount}</span>
                    <span>Time: ${Date.now() - window.startTime || 0}ms</span>
                `;
            }
        }
    }
};
