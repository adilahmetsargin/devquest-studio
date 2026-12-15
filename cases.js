const pair=['twoSum(nums, target)',[[[2,7,11,15],9,[0,1]],[[3,2,4],6,[1,2]],[[3,3],6,[0,1]],[[1],2,[]],[[-4,2,5],1,[0,2]]]]
const unique=['firstUnique(s)',[['leetcode',0],['loveleetcode',2],['aabb',-1],['',-1],['x',0],['abacb',3]]]
const first=[
[unique,pair],
[['reverseWords(s)',[[' a  b ','b a'],['',''],['one','one'],['a\tb   c','c b a']]]],
[['mergeUsers(a, b)',[[[{id:1,n:'A'},{id:2}],[{id:1,n:'B'}],[{id:1,n:'B'},{id:2}]],[[],[],[]],[[],[{id:3}],[{id:3}]]]]],
[['isAnagram(a, b)',[['Listen','silent',true],['aab','abb',false],['New York','york new',true],['','',true],['ab','a',false]]]],
[['findPair(nums, target)',[[[1,2,4,6],8,[2,6]],[[-5,-1,0,4],-1,[-5,4]],[[1,1],2,[1,1]],[[2],4,[]]]]],
[['longestLength(s)',[['abcabcbb',3],['bbbbb',1],['',0],['abba',2]]],['mergeIntervals(intervals)',[[[[1,3],[2,6],[8,10]],[[1,6],[8,10]]],[[[2,3],[1,2]],[[1,3]]],[[],[]]]]],
[unique]]
const bank={
'Flatten nested arrays':['flatten(arr)',[[[1,[2,[3]]],[1,2,3]],[[],[]],[[[1],[],2],[1,2]]]],
'Chunk an array':['chunk(arr, size)',[[[1,2,3],2,[[1,2],[3]]],[[],3,[]],[[1],1,[[1]]]]],
'Remove duplicates by id':['dedupe(arr)',[[[{id:1},{id:1}],[{id:1}]],[[],[]],[[{id:2},{id:3}],[{id:2},{id:3}]]]],
'Binary search':['search(nums, target)',[[[1,2,4],2,1],[[],1,-1],[[-1,2],-1,0],[[2],3,-1]]],
'Valid parentheses':['isValid(s)',[['()',true],['([])',true],['([)]',false],['(',false],['',true]]],
'Sliding window maximum':['maxWindow(nums, k)',[[[1,3,-1,-3,5],3,[3,3,5]],[[1],1,[1]],[[-2,-3],2,[-2]]]],
'Merge sorted arrays':['merge(a, b)',[[[1,3],[2,4],[1,2,3,4]],[[],[2],[2]],[[1],[1],[1,1]]]],
'Rotate a matrix':['rotate(matrix)',[[[[1,2],[3,4]],[[3,1],[4,2]]],[[[1]],[[1]]]]],
'Top K frequent words':['topK(words, k)',[[['a','b','b'],1,['b']],[['z','a'],2,['a','z']]]]
}
export function tests(id,title){
 if(first[id])return first[id]
 const task=bank[title.replace('Mock interview · ','')]
 return [...(task?[task]:[]),...(title.startsWith('Mock interview')?[pair]:[])]
}
