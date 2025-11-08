const schedule = require('node-schedule');
const moment = require('moment');
const mongoose = require('mongoose');
const ScheduleTask = require('./../collections/task_scheduled');
const TaskCollection = require('../collections/task');
const TaskScheduledCollection = require('./../collections/task_scheduled');
const TagCollection = require('../collections/tag');
const TaskFileCollection = require('../collections/task_file');


var rule = new schedule.RecurrenceRule();
rule.hour = 00;
rule.minute = 15;
rule.second = 00;
rule.dayOfWeek = new schedule.Range(0,6);

schedule.scheduleJob(rule, async function () {
   try {
    const scheduleData = await TaskScheduledCollection.find()
    scheduleData.map(async (element) => {
        const task = await TaskCollection.findById({ _id:element.task_id})
        const files = await TaskFileCollection.find({ task_id:element.task_id})
        const tags = await TagCollection.find({ task_id:element.task_id})
        if (element) {
            const today = moment();
            const taskDay = moment(task.created_at);

            const diffDays = today.diff(taskDay, 'days');
            const diffWeek = today.diff(taskDay, 'weeks');
            const diffMonth = today.diff(taskDay, 'months');
            
            var orderCount = await countIt(element.user_id, task.date)
      
            var taskChange = task;
            delete taskChange._id;
            taskChange.order = orderCount + 1;
            taskChange.created_at = moment().format('YYYY-MM-DD HH:mm:ss');
            taskChange.date = moment().format('YYYY-MM-DD HH:mm:ss');

            if(element.scheduled==="daily"&& diffDays >= 1){
               const data= await taskChange.save()
               if(data){
                await TaskScheduledCollection.findByIdAndUpdate(
                    {_id:element._id},
                    { "task_id" : data._id }
                )
                tagsFiles(data._id,tags,files);
                console.log("Daily Task Assign")
               }
            }
            else if(element.scheduled==="biweekly" && diffDays>=3){
                const data= await taskChange.save()
               if(data){
                await TaskScheduledCollection.findByIdAndUpdate(
                    {_id:element._id},
                    { "task_id" : data._id }
                )
                tagsFiles(data._id,tags,files);
                console.log("Weekly Task Assign")
               }
                
              
            }
            else if(element.scheduled==="weekly" && diffWeek>=1){
                const data= await taskChange.save()
               if(data){
                await TaskScheduledCollection.findByIdAndUpdate(
                    {_id:element._id},
                    { "task_id" : data._id }
                )
                tagsFiles(data._id,tags,files);
                console.log("Weekly Task Assign")
               }
                
              
            }
            else if(element.scheduled==="monthly" && diffMonth>=1){
                const data= await taskChange.save()
               if(data){
                await TaskScheduledCollection.findByIdAndUpdate(
                    {_id:element._id},
                    { "task_id" : data._id }
                )
                tagsFiles(data._id,tags,files);
                console.log("Monthly Task Assign")
               }
               
            }
        }
    })
   } catch (error) {
    console.log(error)
   }

})




async function countIt(user_id, date) {
    return await TaskCollection.count({user_id: mongoose.Types.ObjectId(user_id), date: date, is_month: false})
}

async function tagsFiles(task_id, tags,files){

    for (let i = 0; i < tags.length; i++) {
        await TagCollection.create({
            'task_id': task_id,
            'tag': tags[i].tag,
            'created_at': moment().format('YYYY-MM-DD HH:mm:ss')
        }, (err, result) => {
            if (err) {
                console.log(err);
            }
        });
    }

    for (let i = 0; i < files.length; i++) {
        await new TaskFileCollection.create({
            file:files[0].file,
            task_id:task_id ,
            created_at: moment().format('YYYY-MM-DD HH:mm:ss')
        })
    }
 



}