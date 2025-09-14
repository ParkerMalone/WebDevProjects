'use strict';
const path = require('path');
const fs = require('fs');

class TextAnalyzer {
    constructor(pathToFile) {
        this.pathToFile = pathToFile;
        this.text = '';
    }

    readFile() {
        try {
            this.text = fs.readFileSync(this.pathToFile, 'utf8');
        } 
        catch (err) {
            console.error('error: ', err);
        }
    }

    analyzeText() {
        if (!this.text) {
            console.log("text not loaded");
            return;
        }
        let totalWords = 0; 
        let averageWordLength = 0;  
        let totalSentences = 0; 
        let averageWordsPerSentence = 0;    
        let totalParagraphs = 0;
        let averageSentencesPerParagraph = 0;


        const paragraphs = this.text.split(/\n{2}/); //split by 2 newline
        totalParagraphs = paragraphs.length;

        for (let i in paragraphs) {
            const sentences = paragraphs[i].match(/[^\n.!?]+[.!?](?=\s|$)/g) || []; //any non punctuation or newline -> any punctuation -> lookahead check for spaces or end of line
            totalSentences += sentences.length;

            for (let j in sentences) {
                const wordsInSentence = sentences[j].match(/\b\w+\b/g) || [];    //word boundary -> any amt of word char <- word boundary, check globally
                totalWords += wordsInSentence.length;
    
                for (let k in wordsInSentence) {
                    averageWordLength += wordsInSentence[k].length;
                }
            }
        }

        //make sure it doesnt error for div by 0 (not sure how robust you want this to be)
        averageWordLength = totalWords ? (averageWordLength / totalWords) : 0;
        averageWordsPerSentence = totalSentences ? (totalWords / totalSentences) : 0;
        averageSentencesPerParagraph = totalParagraphs ? (totalSentences / totalParagraphs) : 0;


        return {
            totalWords,
            averageWordLength: parseFloat(averageWordLength.toFixed(2)), 
            totalSentences,
            averageWordsPersentence: parseFloat(averageWordsPerSentence.toFixed(2)),
            totalParagraphs,
            averageSentencesPerParagraph: parseFloat(averageSentencesPerParagraph.toFixed(2))
        }
        

    }
        
}

function main() {
    const pathToFile1 = path.join(__dirname, 'data', 'textTest1.txt');
    const pathToFile2 = path.join(__dirname, 'data', 'textTest2.txt');

    const analyzer1 = new TextAnalyzer(pathToFile1);
    const analyzer2 = new TextAnalyzer(pathToFile2);
    
    analyzer1.readFile();
    const result1 = analyzer1.analyzeText();
    console.log(result1);

    analyzer2.readFile();
    const result2 = analyzer2.analyzeText();
    console.log(result2);
}

main()