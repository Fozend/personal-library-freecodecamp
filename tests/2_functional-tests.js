/*
*
*
*       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]-----
*       
*/

const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  this.timeout(5000);
  let bookId;
  const invalidId = "6a860232a2f0c255c498322f"
  /*
  * ----[EXAMPLE TEST]----
  * Each test should completely test the response of the API end-point including response status code!
  */
  test('#example Test GET /api/books', function(done){
     chai.request(server)
      .get('/api/books')
      .end(function(err, res){
        assert.equal(res.status, 200);
        assert.isArray(res.body, 'response should be an array');
        assert.property(res.body[0], 'commentcount', 'Books in array should contain commentcount');
        assert.property(res.body[0], 'title', 'Books in array should contain title');
        assert.property(res.body[0], '_id', 'Books in array should contain _id');
        done();
      });
  });
  /*
  * ----[END of EXAMPLE TEST]----
  */

  suite('Routing tests', function() {


    suite('POST /api/books with title => create book object/expect book object', function() {
      
      test('Test POST /api/books with title', function(done) {
        chai
          .request(server)
          .keepOpen()
          .post('/api/books')
          .send({
              title: 'The Picture of Dorian Gray',
          })
          .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.body.title, 'The Picture of Dorian Gray', 'The title should be as passed');
              assert.equal(res.body.commentcount, 0, 'Count of comments for a new book should be equal zero')
              assert.isNotNull(res.body._id, "New book should contain _id");

              bookId = res.body._id;
              done();
          });
      });
      
      test('Test POST /api/books with no title given', function(done) {
        chai
          .request(server)
          .keepOpen()
          .post('/api/books')
          .send({})
          .end(function (err, res) {
              assert.equal(res.status, 200);
              assert.equal(res.text, 'missing required field title', 'POST request should contain field title');
              done();
          });        
      });
      
    });


    suite('GET /api/books => array of books', function(){
      
      test('Test GET /api/books',  function(done){
        chai.request(server)
          .get('/api/books')
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.isArray(res.body, 'response should be an array');
            assert.property(res.body[0], 'commentcount', 'Books in array should contain commentcount');
            assert.property(res.body[0], 'title', 'Books in array should contain title');
            assert.property(res.body[0], '_id', 'Books in array should contain _id');
            done();
          });
      });      
      
    });


    suite('GET /api/books/[id] => book object with [id]', function(){
      
      test('Test GET /api/books/[id] with id not in db',  function(done){
        chai.request(server)
          .get(`/api/books/${invalidId}`)
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, "no book exists", "The book with id not in db no exists");
            done();
          });
      });
      
      test('Test GET /api/books/[id] with valid id in db',  function(done){
        chai.request(server)
          .get(`/api/books/${bookId}`)
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.property(res.body, 'commentcount', 'Books in array should contain commentcount');
            assert.property(res.body, 'title', 'Books in array should contain title');
            assert.property(res.body, '_id', 'Books in array should contain _id');
            
            assert.equal(res.body.commentcount, 0, 'Count of comments for a new book should be equal zero')
            assert.equal(res.body.title, 'The Picture of Dorian Gray')
            assert.equal(res.body._id, bookId)
            done();
          });
      });
      
    });


    suite('POST /api/books/[id] => add comment/expect book object with id', function(){
      
      test('Test POST /api/books/[id] with comment', function(done){
        chai.request(server)
          .post(`/api/books/${bookId}`)
          .send({
              comment: 'Oscar Wilde great',
          })
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.body.commentcount, 1, 'Count of comments for this book should be increase by 1')
            assert.equal(res.body.comments[0], 'Oscar Wilde great', 'First comment should be Oscar Wilde great')
            assert.equal(res.body.title, 'The Picture of Dorian Gray')
            assert.equal(res.body._id, bookId)
            done();
          });
      });

      test('Test POST /api/books/[id] without comment field', function(done){
        chai.request(server)
          .post(`/api/books/${bookId}`)
          .send({})
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'missing required field comment', 'POST request to book object with id should contain field comment')
            done();
          });
      });

      test('Test POST /api/books/[id] with comment, id not in db', function(done){
        chai.request(server)
          .post(`/api/books/${invalidId}`)
          .send({
              comment: 'sasasa',
          })
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists', 'The book with id not in db no exists')
            done();
          });
      });
      
    });

    suite('DELETE /api/books/[id] => delete book object id', function() {

      test('Test DELETE /api/books/[id] with valid id in db', function(done){
        chai.request(server)
          .delete(`/api/books/${bookId}`)
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, "delete successful", "The book with valid id should be deleted");
            done();
          });
      });

      test('Test DELETE /api/books/[id] with  id not in db', function(done){
        chai.request(server)
          .delete(`/api/books/${invalidId}`)
          .end(function(err, res){
            assert.equal(res.status, 200);
            assert.equal(res.text, "no book exists", "The book with id not in db no exists");
            done();
          });
      });

    });

  });

});
