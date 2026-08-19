'use strict';
const { ObjectId } = require('mongodb');

module.exports = function (app, myDataBase) {

  app.route('/api/books')
    .get(function (req, res){
      console.log("Get All")
      //response will be array of book objects
      //json res format: [{"_id": bookid, "title": book_title, "commentcount": num_of_comments },...]

        myDataBase.find().toArray((err, doc) => {
        if (err) {
          console.log('Err:', err);
          return res.json({ error: "could not get books" });
        }
        console.log(doc)
        res.json(doc);
      })
    })
    
    .post(function (req, res){
      let title = req.body.title;
      console.log("New book title: " + title)

      if (!title) {
        return res.send("missing required field title")
      }

      myDataBase.insertOne(
        {
          title: req.body.title,
          commentcount: 0,
          comments: []
        },
        (err, doc) => {
          if (err) {
            return res.redirect('/');
          } else  {
            console.log(JSON.stringify(doc.ops[0]))
            res.json(doc.ops[0]) //response will contain new book object including atleast _id and title
          }
        }
      )
    })
    
    .delete(function(req, res){
      console.log("Delete All")
      myDataBase.deleteMany({}, (err, doc) => {

        let data;
        if (err) {
          data = "could not delete"
        } else {
          data = "complete delete successful" //if successful response will be 'complete delete successful'
        }
        console.log(data);
        res.send(data);
      })

    });


  app.route('/api/books/:id')
    .get(function (req, res){
      let bookid = req.params.id;
      console.log(`Get book ${bookid}`)

      myDataBase.findOne({ _id: new ObjectId(bookid) }, (err, doc) => {
        
        let data;
        if (err) {
          data = "could not update";
        } else if (!doc) {
          data = "no book exists";
        }else {
          data = doc; //json res format: {"_id": bookid, "title": book_title, "comments": [comment,comment,...]}
        }

        if (typeof data === "string") {
          res.send(data);
          console.log(data);
        } else {
          res.json(data);
          console.log(JSON.stringify(data));
        }

      })

    })
    
    .post(function(req, res){
      let bookid = req.params.id;
      let comment = req.body.comment;
      console.log(`Add comment '${comment}' for book ${bookid}`)

      if (!comment) {
        return res.send("missing required field comment")
      }

      myDataBase.findOneAndUpdate(
        { _id: new ObjectId(bookid) },
        { 
          $push: { "comments": comment },
          $inc: { commentcount: 1 }
        },
        { new: true },
        (err, doc) => {

          let data;
          if (err) {
            return res.send("could not update");
          } 
          else if (!doc.value) {
            return res.send("no book exists");
          }

          myDataBase.findOne( 
            { _id: new ObjectId(bookid) },
                (err, updatedBook) => {
                  if (err) {
                    return res.send("could not update");
                  }

                  res.json(updatedBook);
                })
    
        }
      );
    })
    
    .delete(function(req, res){
      let bookid = req.params.id;
      console.log(`Delete book ${bookid}`)

        myDataBase.findOneAndDelete({ _id: new ObjectId(bookid) }, (err, doc) => {

        let data;
        if (err) {
          data = "could not delete"
        } else if (!doc.value) {
          data = "no book exists"
        } 
        else {
          data = "delete successful" //if successful response will be 'delete successful'
        }
        console.log(data);
        res.send(data);

      });
    });
  
};
